#!/usr/bin/env node
'use strict'
// Run only on the user's own, trusted single-file workbenches. No listener, HTTP server,
// LLM invocation, clipboard, auto-edit or global agent hook.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const {validAction,names}=require('./advice.cjs')
const {locate,read,session,wait,ack}=require('./inbox.cjs')
const print=data=>console.log(JSON.stringify(data,null,2))
function playwright(){
  const choices=[]
  if(process.env.PLAYWRIGHT_PATH)choices.push(process.env.PLAYWRIGHT_PATH)
  else{
    try{choices.push(require.resolve('playwright'))}catch{}
    const npm=path.join(os.homedir(),'.npm','_npx')
    if(fs.existsSync(npm))for(const name of fs.readdirSync(npm)){
      const dir=path.join(npm,name)
      try{
        const pkg=JSON.parse(fs.readFileSync(path.join(dir,'package.json')))
        if(pkg._npx?.packages?.some(n=>/^playwright(@|$)/.test(n)))
          choices.push(path.join(dir,'node_modules','playwright'))
      }catch{}
    }
  }
  for(const src of choices){
    try{
      const entry=require.resolve(src),{chromium}=require(entry)
      if(fs.existsSync(chromium.executablePath()))return {chromium,entry}
    }catch{}
  }
  throw Error('Local Playwright and Chromium unavailable. Open the HTML normally with feedback off, or set PLAYWRIGHT_PATH to an existing installation.')
}
function prepare(target){
  const source=fs.readFileSync(target.html,'utf8')
  const labels=[...source.matchAll(/\bdata-wb-use\s*=\s*["']([A-Za-z]+)["']/g)].map(m=>m[1])
  if(labels.some(name=>!validAction(name)))throw Error('Unknown action label. Use the fixed actions list.')
  if(!labels.length&&!/workbenchAdvice\??\.note\s*\(/.test(source))
    throw Error('No personal action markers found. Connect real workbench controls first.')
  if(!/\bdata-wb-advice\b/.test(source))throw Error('Include the hidden local pause and erase controls in settings.')
  const {entry}=playwright()
  if(process.platform==='win32')return {launch:[process.execPath,__filename,'open',target.html]}
  const quote=s=>"'"+s.replaceAll("'","'\\''")+"'"
  const ext=process.platform==='darwin'?'.command':'.sh'
  const stem=path.basename(target.html,path.extname(target.html))
  const file=path.join(path.dirname(target.html),'Open '+stem+ext)
  const signature='#!/bin/sh\n# html-workbench personal launcher v1\n'
  const script=signature+'set -eu\ncd -- "$(dirname -- "$0")"\nexport PLAYWRIGHT_PATH='+quote(entry)+
    '\nexec '+quote(process.execPath)+' '+quote(__filename)+' open '+quote(path.basename(target.html))+'\n'
  if(fs.existsSync(file)){
    if(!fs.lstatSync(file).isFile()||!fs.readFileSync(file,'utf8').startsWith(signature))throw Error('Launcher filename already in use. Keep that file and use open directly.')
    fs.writeFileSync(file,script,{mode:0o700})
  }else fs.writeFileSync(file,script,{mode:0o700,flag:'wx'})
  fs.chmodSync(file,0o700)
  return {launcher:file,build:target.revision.slice(0,16),mode:'personal, offline, local agent inbox'}
}
// Executed inside the dedicated browser only. No keyboard/input recording.
// Instrument successful actions with note() OR a data-wb-use attribute, never both.
function attach({url,allowed}){
  if(window!==top||location.href.split('#')[0]!==url)return
  const signal=window.__localWorkbenchSignal
  const send=code=>signal(code).catch(()=>null)
  const note=code=>{
    if(document.visibilityState!=='visible'||!allowed.includes(code))return
    void send(code)
  }
  Object.defineProperty(window,'workbenchAdvice',{value:Object.freeze({note}),configurable:false})
  window.addEventListener('blur',()=>void send('@blur'))
  window.addEventListener('pagehide',()=>void send('@blur'))
  document.addEventListener('visibilitychange',()=>{if(document.hidden)void send('@blur')})
  function control(e){
    if(!e.isTrusted)return
    const n=e.target.closest?.('[data-wb-use]')
    if(!n||n.matches(':disabled,[aria-disabled=true]'))return
    if((e.type==='change')!==n.matches('select,input'))return
    note(n.dataset.wbUse)
  }
  document.addEventListener('click',control,true)
  document.addEventListener('change',control,true)
  // This optional host element belongs in the workbench settings.
  document.addEventListener('DOMContentLoaded',async()=>{
    const box=document.querySelector('[data-wb-advice]')
    if(!box)return
    const info=document.createElement('span'),toggle=document.createElement('button'),clear=document.createElement('button')
    const details=document.createElement('details'),title=document.createElement('summary'),list=document.createElement('ul')
    title.textContent='View suggestions'
    details.append(title,list)
    details.style.flexBasis='100%'
    details.hidden=true
    title.style.cursor='pointer'
    details.addEventListener('toggle',async()=>{
      if(!details.open)return
      const ideas=await send('@ideas')
      if(!details.open)return
      list.replaceChildren()
      for(const {occurrences,sequence,idea} of ideas||[]){
        const row=document.createElement('li')
        const pattern=sequence.map(k=>k.replace(/[A-Z]/g,c=>' '+c.toLowerCase())).join(' → ')
        row.textContent=pattern+' × '+occurrences+'. '+idea
        list.append(row)
      }
      if(!list.childElementCount)render(await send('@status'))
    })
    toggle.type=clear.type='button'
    clear.textContent='Erase & stop'
    const render=state=>{
      const paused=state==='paused'
      info.textContent=({pending:'Personal UI advice · local only',paused:'Personal UI advice paused',
        ready:'UI advice in local inbox',read:'Advice reviewed · collection stopped'})[state]||'UI advice unavailable'
      toggle.hidden=state!=='pending'&&!paused
      details.hidden=state!=='ready'
      if(details.hidden){details.open=false;list.replaceChildren()}
      toggle.textContent=paused?'Resume':'Pause'
      toggle.onclick=async()=>render(await send(paused?'@resume':'@pause'))
      clear.onclick=async()=>render(await send('@clear'))
    }
    render(await send('@status'))
    box.replaceChildren(info,details,toggle,clear)
    box.hidden=false
    window.addEventListener('wb-advice-state',async()=>render(await send('@status')))
    box.closest('details')?.addEventListener('toggle',async()=>render(await send('@status')))
  },{once:true})
}
async function launch(target,opts={}){
  const {chromium}=playwright()
  const url=pathToFileURL(target.html).href
  fs.mkdirSync(target.dir,{recursive:true,mode:0o700})
  const ctx=await chromium.launchPersistentContext(target.profile,{
    headless:!!opts.headless,viewport:opts.headless?{width:1320,height:840}:null,
    offline:true,serviceWorkers:'block',acceptDownloads:true,
    args:['--disable-background-networking','--no-default-browser-check']
  })
  try{
    const page=ctx.pages()[0]||await ctx.newPage()
    const transfers=new Set()
    const clock=opts.clock||(()=>performance.now())
    let engine,failed=false
    function disable(){
      if(!failed)console.error('Personal UI advice is unavailable. Your workbench remains open.')
      failed=true
    }
    try{engine=session(target,{limits:opts.limits,deliver:report=>{
      ;(opts.deliver||print)(report)
      page.evaluate(()=>window.dispatchEvent(new Event('wb-advice-state'))).catch(()=>{})
    }})}catch{disable()}
    await page.exposeBinding('__localWorkbenchSignal',({frame},value)=>{
      if(failed||frame!==page.mainFrame()||frame.url().split('#')[0]!==url||typeof value!=='string')return null
      try{
        if(value==='@ideas')return read(target).suggestions||[]
        if(value==='@status'&&engine.control('status')==='ready')return read(target).status
        if(['@pause','@resume','@clear','@blur','@status'].includes(value))return engine.control(value.slice(1))
        if(validAction(value))engine.accept(value,clock())
      }catch{disable()}
      return null
    })
    page.on('framenavigated',frame=>{if(frame===page.mainFrame())engine?.control('blur')})
    await page.addInitScript(attach,{url,allowed:names})
    // Playwright otherwise deletes the user's normal exports at close.
    page.on('download',download=>{
      const save=(async()=>{
        const dest=opts.downloads||path.join(os.homedir(),'Downloads')
        fs.mkdirSync(dest,{recursive:true})
        const name=path.parse(path.basename(download.suggestedFilename()).replace(/[\x00-\x1f/\\:]/g,'_'))
        const temp=await download.path()
        for(let i=0;i<1000;i++){
          const filename=(name.name.replace(/^\.+/,'')||'workbench')+(i?' ('+i+')':'')+name.ext
          try{fs.copyFileSync(temp,path.join(dest,filename),fs.constants.COPYFILE_EXCL);return}
          catch(e){if(e.code!=='EEXIST')throw e}
        }
        throw Error('Download name conflict.')
      })().catch(async()=>{
        console.error('Export could not be saved. Keep the workbench open and retry.')
        await page.evaluate(()=>alert('Could not save the export in Downloads. Keep the workbench open and retry.')).catch(()=>{})
      })
      transfers.add(save);save.finally(()=>transfers.delete(save))
    })
    await page.goto(url,{waitUntil:'domcontentloaded'})
    return {ctx,page,flush:()=>Promise.all([...transfers])}
  }catch(e){await ctx.close();throw e}
}
async function main([cmd,file,seconds]){
  if(cmd==='actions'){print(names);return}
  if(!file)throw Error('Usage: node personal.cjs prepare|open|read|wait|ack|clear FILE.html [wait-seconds], inbox [DIRECTORY], or actions.')
  if(cmd==='inbox'){
    const rows=[]
    for(const item of fs.readdirSync(file,{withFileTypes:true})){
      if(!item.isFile()||!/\.html?$/i.test(item.name))continue
      const target=locate(path.join(file,item.name))
      const note=read(target)
      if(note.status==='ready')rows.push({file:item.name,...note})
    }
    print(rows);return
  }
  const target=locate(file)
  if(cmd==='prepare')return print(prepare(target))
  if(cmd==='read')return print(read(target))
  if(cmd==='ack')return print(ack(target))
  if(cmd==='clear')return print({status:session(target).control('clear')})
  if(cmd==='wait')return print(await wait(target,Number(seconds||1200)))
  if(cmd!=='open')throw Error('Unknown command.')
  console.log('Personal mode · offline · UI advice only. Normal exports go to Downloads. Close the workbench window when finished.')
  const {ctx,page,flush}=await launch(target)
  if(!page.isClosed())await new Promise(resolve=>page.once('close',resolve))
  await flush()
  await ctx.close()
}
module.exports={launch,prepare,playwright}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{
  console.error('Personal workbench · '+e.message.split('\n')[0]);process.exitCode=1
})
