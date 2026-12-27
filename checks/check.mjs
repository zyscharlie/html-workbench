import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {join} from 'node:path'
import {apply, name} from '../dsh.mjs'

const json=p=>JSON.parse(readFileSync(p,'utf8'))
const plugin='plugins/html-workbench'
const manifest=json(plugin+'/.codex-plugin/plugin.json')
const market=json('.agents/plugins/marketplace.json')
const pkg=json('package.json')
assert.equal(pkg.version,manifest.version)
assert.equal(manifest.name,name)
assert.equal(market.plugins[0].source.path,'./'+plugin)
assert.equal(market.plugins[0].name,name)
for (const key of ['logo','composerIcon']) assert.ok(existsSync(join(plugin,manifest.interface[key])))
for (const key of ['shortDescription','displayName']) assert.ok(manifest.interface[key].length<=30)
assert.equal(manifest.interface.defaultPrompt.every(p=>p.length<=128),true)
let provider
apply({skills:{registerProvider(factory){provider=factory()}}})
const {candidates,complete}=await provider.list()
assert.equal(complete,true)
assert.equal(candidates.length,1)
const skill=await provider.get(candidates[0])
assert.equal(skill.name,name)
assert.ok(skill.invocation.modelInvocable && skill.invocation.userInvocable)
assert.equal(await provider.get({...candidates[0],locator:'/'}),undefined)
assert.match(skill.content,/^# HTML Workbench/)
const base=skill.resourceBase.path
assert.equal(json(join(base,'package.json')).version,pkg.version)
for(const [,file] of skill.content.matchAll(/(?:\x60|\()((?:references|assets|profiles|scripts)\/[a-z0-9_.-]+)/gi)){
  assert.ok(existsSync(join(base,file)), file)
}
console.log('PASS · DSH discovery, resource paths, Codex manifest and marketplace')
