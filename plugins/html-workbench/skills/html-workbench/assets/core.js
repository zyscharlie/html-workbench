/* HTML artifact core v2: optional, dependency-free, not a complete application. */
(function(root){
  "use strict";
  const clone = x => JSON.parse(JSON.stringify(x));
  const safeJSON = x => JSON.stringify(x).replace(/</g,"\\u003c");
  function indexRows(rows, idField="id") {
    if (!Array.isArray(rows)) throw Error("Expected array");
    const m=new Map(); for(const row of rows){
      const id=row && row[idField];
      if(typeof id!=="string"||!id.trim()||m.has(id)) throw Error("Invalid or duplicate ID: "+id);
      m.set(id,row);
    } return m;
  }
  const hasValue=x=>x!==null&&x!==undefined&&x!=="";
  function isComplete(record, validators) {
    return Object.entries(validators).every(([field,valid])=>hasValue(record[field])&&valid(record[field]));
  }
  function storageKey(...parts){
    if(parts.some(p=>typeof p!=="string"||!p.trim()))throw Error("Storage identity required");
    return "html-artifact:v2:"+parts.map(encodeURIComponent).join(":");
  }
  function probeStorage(storage){
    let key;try {key="__artifact_probe_"+Date.now()+"_"+Math.random();storage.setItem(key,"1");if(storage.getItem(key)!=="1")throw Error("Readback failed");storage.removeItem(key);return {ok:true};}catch(e){return {ok:false,error:String(e)};}
  }
  // Optimistic conflict detection only; NOT an atomic cross-tab lock.
  function checkpointStore(storage,key,identity){
    let lastRaw=null,loaded=false;
    function check(obj){for(const [k,v] of Object.entries(identity))if(obj[k]!==v)throw Error("Identity mismatch: "+k);return obj;}
    return {
      load(){try{lastRaw=storage.getItem(key);const value=lastRaw===null?null:check(JSON.parse(lastRaw));loaded=true;return {ok:true,value};}catch(e){loaded=false;return {ok:false,error:String(e)};}},
      save(obj){try{if(!loaded)throw Error("Load first");check(obj);if(storage.getItem(key)!==lastRaw)throw Error("External modification; export checkpoint instead");const raw=JSON.stringify(obj);storage.setItem(key,raw);if(storage.getItem(key)!==raw)throw Error("Readback failed");lastRaw=raw;return {ok:true};}catch(e){return {ok:false,error:String(e)};}}
    };
  }
  function validateCheckpoint(obj, identity, allowedIds, validateItem, idField="id") {
    if(!obj||typeof obj!=="object"||Array.isArray(obj))throw Error("Invalid checkpoint");
    for(const [k,v] of Object.entries(identity))if(obj[k]!==v)throw Error("Identity mismatch: "+k);
    if(obj.scope!=="full")throw Error("Full checkpoint required");
    const rows=indexRows(obj.items,idField);for(const [id,row] of rows){if(!allowedIds.has(id)||!validateItem(row))throw Error("Invalid item: "+id);}
    if(rows.size!==allowedIds.size)throw Error("Incomplete full checkpoint");
    return clone(obj); // Caller must whitelist schema fields, preview and commit atomically.
  }
  function history(initial,limit=100){
    let state=clone(initial),past=[],future=[];
    return {get:()=>clone(state),commit(next){past.push(state);if(past.length>limit)past.shift();state=clone(next);future=[];return clone(state);},undo(){if(past.length){future.push(state);state=past.pop();}return clone(state);},redo(){if(future.length){past.push(state);state=future.pop();}return clone(state);},reset(next){state=clone(next);past=[];future=[];}};
  }
  // Safe text CSV for spreadsheet consumption. Use JSON for exact strings.
  function csvCell(v){let s=v==null?"":String(v);if(typeof v==="string"&&/^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
  function toCSV(rows,fields){return [fields.map(csvCell).join(","),...rows.map(row=>fields.map(k=>csvCell(row[k])).join(","))].join("\r\n");}
  function download(name,text,type="application/json;charset=utf-8"){
    const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function isEditing(e){const el=e.target;return !!(e.isComposing||e.keyCode===229||el?.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])"));}
  function text(tag,value){const el=document.createElement(tag);el.textContent=value==null?"":String(value);return el;}
  const api={clone,safeJSON,indexRows,hasValue,isComplete,storageKey,probeStorage,checkpointStore,validateCheckpoint,history,csvCell,toCSV,download,isEditing,text};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.HTMLArtifactCore=api;
})(typeof globalThis!=="undefined"?globalThis:this);
