'use strict'
// Independent inbox reader, separate personal profile, full default thresholds with a simulated action clock.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {spawn,execFileSync}=require('node:child_process')
const {once}=require('node:events')
const {pathToFileURL}=require('node:url')
const script=require.resolve('../scripts/personal.cjs')
const {launch,prepare,playwright}=require(script)
const {locate,load,read}=require('../scripts/inbox.cjs')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'workbench-personal-'))
const app=path.join(temp,"sample's private task.html"),downloads=path.join(temp,'downloads')
process.env.WORKBENCH_HOME=path.join(temp,'inbox')
const cli=(...args)=>JSON.parse(execFileSync(process.execPath,[script,...args]))
fs.writeFileSync(app,[
 '<!doctype html><meta charset="utf-8"><title>Personal browser fixture</title>',
 '<button id="a" data-wb-use="showSource">Source</button><button id="b" data-wb-use="showResult">Result</button>',
 '<input id="work"><button id="export" data-wb-use="export">Export</button>',
 '<section hidden data-wb-advice></section><span id="display"></span>',
 '<script>const work=document.querySelector("#work");work.value=localStorage.draft||"";work.oninput=()=>localStorage.draft=work.value;',
 'for(const id of ["a","b"])document.getElementById(id).onclick=()=>document.querySelector("#display").textContent=id;',
 'document.querySelector("#export").onclick=()=>{const a=document.createElement("a");a.download="review.json";a.href=URL.createObjectURL(new Blob([JSON.stringify({note:work.value})]));a.click()}</script>'
].join('\n'))
const target=locate(app)
const events=[],errors=[],network=[]
let now=0,instance,browser,listener
const open=async()=>{
  instance=await launch(target,{headless:true,clock:()=>now,deliver:event=>events.push(event),downloads})
  const p=instance.page
  p.setDefaultTimeout(3500)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
  await p.waitForSelector('[data-wb-advice]:visible')
  return p
}
const click=async(p,i)=>{
  now+=8000
  await p.click(i%2?'#b':'#a')
  await p.evaluate(()=>window.__localWorkbenchSignal('@status'))
}
;(async()=>{
  const setup=prepare(target)
  if(process.platform!=='win32'){
    assert.equal(fs.statSync(setup.launcher).mode&0o777,0o700)
    execFileSync('sh',['-n',setup.launcher])
  }
  browser=await playwright().chromium.launch()
  const standard=await browser.newPage({offline:true})
  await standard.goto(pathToFileURL(app).href)
  assert.ok(await standard.locator('[data-wb-advice]').isHidden())
  assert.equal(await standard.evaluate(()=>typeof window.workbenchAdvice),'undefined')
  assert.ok(!fs.existsSync(target.state))
  await browser.close();browser=null
  let p=await open()
  assert.equal(await p.evaluate(()=>navigator.onLine),false)
  await p.fill('#work','private transcript 1478')
  assert.ok(await p.getByText('View suggestions').isHidden())
  await p.evaluate(()=>{document.querySelector('#a').click();window.workbenchAdvice.note('private transcript 1478')})
  assert.equal(load(target).state.total,0)
  for(let i=0;i<20;i++)await click(p,i)
  assert.equal(read(target).status,'pending')
  await p.getByRole('button',{name:'Pause'}).click()
  await p.getByRole('button',{name:'Resume'}).waitFor()
  await click(p,0)
  assert.equal(load(target).state.total,20)
  await p.getByRole('button',{name:'Resume'}).click()
  await p.getByRole('button',{name:'Pause'}).waitFor()
  await instance.ctx.close()
  p=await open()
  assert.equal(await p.inputValue('#work'),'private transcript 1478')
  listener=spawn(process.execPath,[script,'wait',app,'15'])
  let output=''
  listener.stdout.on('data',data=>output+=data)
  const finished=once(listener,'close')
  for(let i=0;i<22;i++)await click(p,i)
  assert.equal(events.length,1)
  assert.equal((await finished)[0],0)
  assert.deepEqual(JSON.parse(output),events[0])
  assert.deepEqual(events[0].suggestions[0].sequence,['showSource','showResult'])
  assert.equal(events[0].suggestions[0].occurrences,20)
  assert.doesNotMatch(output+fs.readFileSync(target.state,'utf8'),/1478|private task|private transcript/)
  assert.equal(cli('inbox',temp).length,1)
  await p.getByText('UI advice in local inbox',{exact:true}).waitFor()
  await p.getByText('View suggestions').click()
  await p.getByText(/show source → show result × 20.*side-by-side/).waitFor()
  assert.equal(cli('inbox',temp).length,1)
  for(let i=0;i<2;i++){
    await Promise.all([p.waitForEvent('download'),p.click('#export')])
    await instance.flush()
  }
  assert.equal(events.length,1)
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(downloads,'review (1).json'))),{note:'private transcript 1478'})
  await p.getByRole('button',{name:'Erase & stop'}).click()
  await p.getByText('Personal UI advice paused').waitFor()
  assert.deepEqual(cli('inbox',temp),[])
  assert.equal(await p.locator('[data-wb-advice] li').count(),0)
  assert.equal(await p.inputValue('#work'),'private transcript 1478')
  await instance.ctx.close();instance=null
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(downloads,'review.json'))),{note:'private transcript 1478'})
  assert.deepEqual(errors,[]);assert.deepEqual(network,[])
  console.log('PASS · direct HTML inactive, real clicks, pause/resume, independent waiting agent, versioned inbox, exports, restart, erasure, no network')
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1}).finally(async()=>{
  if(listener&&listener.exitCode===null)listener.kill()
  await instance?.ctx.close()
  await browser?.close()
  fs.rmSync(temp,{recursive:true,force:true})
})
