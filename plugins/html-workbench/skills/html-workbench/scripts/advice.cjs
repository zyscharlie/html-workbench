'use strict'
// Personal interaction counters. Only this closed vocabulary can reach disk.
// Use neutral action names. No IDs, labels, input values, decisions or timestamps.
const names = [
  'advance','back','jump','find','filter','clearFilter','sort','openDetails','closeDetails',
  'showSource','showResult','compare','openNotes','lookup','openHelp','openSettings',
  'changeSize','changeSpeed','play','rewind','replay','zoomIn','zoomOut','fit','pan',
  'showChart','showTable','openLog','refresh','undo','redo','save','export','complete'
]
const actions = new Set(names)
const rules = [
  ['rewind','play','Offer a play-with-context control. Keep the original segment boundaries and normal play button.'],
  ['showSource','showResult','Offer a side-by-side source and result view if both are allowed to be visible together.'],
  ['showResult','showSource','Offer a side-by-side source and result view if both are allowed to be visible together.'],
  ['openDetails','closeDetails','Try a pinnable detail pane with a keyboard toggle. Keep the current row and scroll position.'],
  ['showChart','showTable','Consider linking the chart and the underlying rows in one view. Keep the same filters and denominator.'],
  ['showTable','showChart','Consider linking the chart and the underlying rows in one view. Keep the same filters and denominator.'],
  ['zoomIn','fit','Offer a press-and-hold magnifier or a return-to-fit shortcut. Preserve source coordinates.'],
  ['zoomIn','zoomOut','Offer a temporary zoom control that restores the previous scale on release.'],
  ['filter','clearFilter','Offer a temporary filter toggle that restores the previous scope. Keep export scope explicit.'],
  ['openSettings','changeSize','Make text size directly accessible and remember it in this personal view.'],
  ['openSettings','changeSpeed','Offer a way to remember the current listening speed from the player. Keep timing data unchanged.'],
  ['openLog','refresh','Show log freshness beside the current step. Keep refresh under user control.'],
  ['undo','redo','Check whether a before-and-after preview would help, without changing the undo history.']
]
const singles = [
  ['replay','Consider an optional repeat control with a visible stop button. Preserve the task’s listening rules.'],
  ['openHelp','Consider showing the most relevant shortcuts beside the controls, with help on focus.'],
  ['openNotes','Offer a docked notes pane that follows the active item without losing the draft.'],
  ['lookup','Offer a lookup shortcut. Keep query entry and any external request under explicit user control.']
]
const MAX=1_000_000
const defaults=Object.freeze({minMs:300000,minActions:25,idleMs:30000,pairMs:10000,minPair:5,minSingle:8})
const fresh=()=>({v:1,ms:0,total:0,counts:{},pairs:{},paused:false,done:false})
const integer=x=>Number.isSafeInteger(x)&&x>=0&&x<=MAX
const validAction=name=>actions.has(name)
const validPair=key=>typeof key==='string'&&key.split('/').length===2&&key.split('/').every(validAction)
function check(state){
  if(!state||state.v!==1||!integer(state.total)||!Number.isSafeInteger(state.ms)||state.ms<0||
    state.ms>86400000||typeof state.paused!=='boolean'||typeof state.done!=='boolean')throw Error('Invalid counter state.')
  const clean=fresh()
  for(const k of ['ms','total','done','paused'])clean[k]=state[k]
  for(const key of ['counts','pairs']){
    if(!state[key]||Array.isArray(state[key])||typeof state[key]!=='object')throw Error('Invalid counters.')
    for(const [k,v] of Object.entries(state[key])){
      if(!(key==='counts'?validAction(k):validPair(k))||!integer(v))throw Error('Invalid counter.')
      clean[key][k]=v
    }
  }
  return clean
}
function candidates(state,limits=defaults){
  const {total,ms,counts,pairs}=check(state)
  if(total<limits.minActions||ms<limits.minMs)return []
  const found=[]
  for(const [a,b,idea] of rules){
    const n=pairs[a+'/'+b]||0
    if(n>=limits.minPair&&n>=counts[a]*0.45)found.push({sequence:[a,b],occurrences:n,idea})
  }
  for(const [a,idea] of singles){
    const n=counts[a]||0
    if(n>=limits.minSingle&&n>=total*0.08)found.push({sequence:[a],occurrences:n,idea})
  }
  // Leave room for unforeseen patterns without treating routine work as a problem.
  const exploratory=new Set(['openDetails','openNotes','openSettings','openHelp','showTable','showChart',
    'find','lookup','rewind','pan','fit','openLog','compare','zoomIn','showSource','showResult'])
  if(!found.length)for(const [key,n] of Object.entries(pairs)){
    const [a,b]=key.split('/')
    if(a!==b&&exploratory.has(a)&&exploratory.has(b)&&n>=8&&n>=counts[a]*0.7)
      found.push({sequence:[a,b],occurrences:n,idea:'Check whether these two controls belong together. Offer a shortcut or nearby placement only if it helps. Keep both actions independent.'})
  }
  const seen=new Set()
  return found.sort((a,b)=>b.occurrences-a.occurrences).filter(item=>{
    if(seen.has(item.idea))return false
    seen.add(item.idea);return true
  }).slice(0,3)
}
function counter(saved=fresh(),limits=defaults){
  let state=check(saved),last=null,previous=null
  const reset=()=>{last=null;previous=null}
  function note(name,now){
    if(!validAction(name)||!Number.isFinite(now)||state.done||state.paused)return false
    const gap=last===null?Infinity:now-last
    if(gap>=0&&gap<=limits.idleMs){
      state.ms=Math.min(86400000,state.ms+Math.floor(gap))
      if(gap<=limits.pairMs){
        const pair=previous+'/'+name
        state.pairs[pair]=Math.min(MAX,(state.pairs[pair]||0)+1)
      }
    }
    state.total=Math.min(MAX,state.total+1)
    state.counts[name]=Math.min(MAX,(state.counts[name]||0)+1)
    last=now;previous=name
    return true
  }
  return {note,reset,snapshot:()=>check(state),suggest:()=>candidates(state,limits),
    pause(value){reset();state.paused=!!value},
    clear(){state=fresh();state.paused=true;reset()},
    finish(){state=fresh();state.done=true;reset()}}
}
module.exports={names,defaults,validAction,counter,candidates}
