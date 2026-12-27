'use strict'
// An inbox belongs to one local HTML path and build. The locator is never embedded in the HTML.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {createHash,randomBytes}=require('node:crypto')
const {counter,candidates,defaults}=require('./advice.cjs')
const digest=input=>createHash('sha256').update(input).digest('hex')
function locate(file,root=process.env.WORKBENCH_HOME||path.join(os.homedir(),'.local','state','html-workbench')){
  const html=fs.realpathSync(file)
  if(!/\.html?$/i.test(html)||!fs.statSync(html).isFile())throw Error('Expected a local HTML workbench.')
  const id=digest(html),revision=digest(fs.readFileSync(html))
  const dir=path.join(path.resolve(root),id)
  return {html,id,revision,dir,state:path.join(dir,revision+'.json'),profile:path.join(dir,'browser')}
}
function store(target,value){
  fs.mkdirSync(target.dir,{mode:0o700,recursive:true})
  const tmp=target.state+'.'+randomBytes(6).toString('hex')+'.tmp'
  try{
    fs.writeFileSync(tmp,JSON.stringify(value)+'\n',{flag:'wx',mode:0o600})
    fs.renameSync(tmp,target.state)
  }finally{try{fs.unlinkSync(tmp)}catch{}}
}
function load(target){
  try{
    const st=fs.lstatSync(target.state)
    if(!st.isFile()||st.size>64000)throw Error('Invalid local UI state.')
    const s=JSON.parse(fs.readFileSync(target.state,'utf8'))
    if(!['pending','ready','read'].includes(s.status))throw Error('Invalid inbox status.')
    return {status:s.status,state:counter(s.state).snapshot()}
  }catch(e){
    if(e.code==='ENOENT')return {status:'pending',state:counter().snapshot()}
    throw e
  }
}
function report(target,saved,limits=defaults){
  const state=saved.state
  const result={kind:'workbench.ui-advice.v1',build:target.revision.slice(0,16),
    status:state.paused?'paused':saved.status}
  if(saved.status==='ready'&&!state.paused){
    result.suggestions=candidates(state,limits)
    result.guidance='Personal UI advice only. Repetition can be intentional. Keep task output and rules fixed. Let the user decide.'
  }
  return result
}
function read(target){return report(target,load(target))}
function ack(target){
  const s=load(target)
  if(s.status==='ready'){
    const c=counter();c.finish()
    store(target,{status:'read',state:c.snapshot()})
  }
  return read(target)
}
function session(target,{limits=defaults,deliver=()=>{}}={}){
  const saved=load(target),c=counter(saved.state,limits)
  let status=saved.status
  const persist=()=>store(target,{status,state:c.snapshot()})
  function current(){return report(target,{state:c.snapshot(),status},limits)}
  function accept(token,now){
    if(status!=='pending'||!c.note(token,now))return
    if(c.suggest().length)status='ready'
    persist()
    if(status==='ready')deliver(current())
  }
  function control(action){
    if(action==='clear'){
      c.clear();status='pending';persist()
    }else if(action==='pause'&&status==='pending'){
      c.pause(true);persist()
    }else if(action==='resume'&&status==='pending'){
      c.pause(false);persist()
    }else if(action==='blur')c.reset()
    return current().status
  }
  return {accept,control,current}
}
async function wait(target,seconds){
  if(!Number.isInteger(seconds)||seconds<1||seconds>86400)throw Error('Wait between 1 and 86400 seconds.')
  const end=Date.now()+seconds*1000
  while(true){
    const result=read(target)
    if(result.status!=='pending'||Date.now()>=end)return result
    await new Promise(resolve=>setTimeout(resolve,Math.min(900,Math.max(10,end-Date.now()))))
  }
}
module.exports={locate,load,read,session,ack,wait}
