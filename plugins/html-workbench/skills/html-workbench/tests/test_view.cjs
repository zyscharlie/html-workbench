const assert = require('node:assert/strict');
const {create} = require('../assets/editable-view.js');
const profile = {
  id:'audio-v1', zones:['left','right'], panels:['speech','player','lookup'],
  required:['speech','player'], options:{playbackRate:[1,1.5,2],fontSize:[18,22]},
  initial:{slots:{left:['player'],right:['speech']},prefs:{playbackRate:1,fontSize:18}}
};
const kit=create(profile), start=kit.initial();
const view=kit.apply(start,[['set','playbackRate',1.5],['move','speech','left',0],['move','lookup','right',0]]);
assert.deepEqual(view.prefs,{playbackRate:1.5,fontSize:18});
assert.deepEqual(view.slots.left,['speech','player']);
assert.deepEqual(start,profile.initial);
assert.deepEqual(kit.unpack(JSON.parse(JSON.stringify(kit.pack(view)))),view);
assert.deepEqual(kit.apply(view,[['reset']]),start);
for(const op of [['set','playbackRate',1.7],['set','playbackRate','1.5'],['hide','speech'],
 ['move','player','left',5],['set','submit',true],['run','x'],['reset',1],['set','__proto__',{}]]){
  assert.throws(()=>kit.apply(view,[['set','fontSize',22],op]));
  assert.equal(view.prefs.fontSize,18);
}
for(const file of [{...kit.pack(view),profile:'foreign'},{...kit.pack(view),data:[]},
 {...kit.pack(view),view:{...view,slots:{left:[],right:['player','player']}}}])
  assert.throws(()=>kit.unpack(file));
console.log('PASS view reducer, protected panels, speed, atomicity, reset and portability');
