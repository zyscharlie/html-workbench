// Run after packaging with the Codex CLI and a local DSH node_modules installation.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {readFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
const scratch = mkdtempSync(join(tmpdir(),'workbench-test-'))
const {name,version}=JSON.parse(readFileSync('package.json'))
const pkg=resolve('dist',name+'-'+version+'.tgz')
const zip=resolve('dist/html-workbench-codex-'+version+'.zip')
try {
  const dir = join(scratch,'node_modules',name)
  mkdirSync(dir,{recursive:true})
  execFileSync('tar',['-xzf',pkg,'--strip-components=1','-C',dir])
  const fromDSH=createRequire(resolve(process.env.DSH_CONTROL_HOME||'.','package.json'))
  const {Context}=fromDSH('@deepseek-ai/cordis')
  const ctx = new Context()
  await ctx.plugin(fromDSH('@deepseek-ai/dsh-skill').default)
  const fromPackage=createRequire(join(scratch,'package.json'))
  const handle=await ctx.plugin(fromPackage(name))
  const [entry]=await ctx.skills.list()
  assert.equal(entry.name,'html-workbench')
  const found=await ctx.skills.get(entry.name)
  assert.match(found.content,/^# HTML Workbench/)
  assert.ok(existsSync(join(found.resourceBase.path,'scripts','personal.cjs')))
  await handle.dispose()
  assert.equal((await ctx.skills.list()).length,0)
  console.log('PASS · DSH packaged skill registration, discovery, loading and removal')
  if(existsSync('index.json')){
    const {parseMarketIndex,marketInstallTarget}=fromDSH('@deepseek-ai/dsh-plugin-market-index')
    const {plugins:[bundle]}=parseMarketIndex(JSON.parse(readFileSync('index.json')),'https://raw.githubusercontent.com/zyscharlie/html-workbench/main/index.json')
    assert.equal(bundle.name,name)
    assert.equal(bundle.versions[0].version,version)
    assert.equal(marketInstallTarget(name,bundle.versions[0]).spec,'git+https://github.com/zyscharlie/html-workbench.git#'+bundle.versions[0].source.commit)
    console.log('PASS · DSH index and pinned install URL')
  }
  const home=join(scratch,'codex')
  mkdirSync(home)
  const env={PATH:process.env.PATH,HOME:scratch,CODEX_HOME:home,XDG_CONFIG_HOME:join(scratch,'config'),XDG_CACHE_HOME:join(scratch,'cache')}
  const codex=(...args)=>JSON.parse(execFileSync('codex',['plugin',...args,'--json'],{cwd:scratch,env,timeout:30000,encoding:'utf8'}))
  const root=join(scratch,'store')
  mkdirSync(join(root,"plugins"),{recursive:true})
  mkdirSync(join(root,'.agents/plugins'),{recursive:true})
  execFileSync('cp',[resolve('.agents/plugins/marketplace.json'),join(root,'.agents/plugins')])
  execFileSync('unzip',['-q',zip,'-d',join(root,'plugins/html-workbench')])
  const market='html-workbench-tools',id='html-workbench@'+market
  assert.equal(codex('marketplace','add',process.env.WORKBENCH_MARKETPLACE||root).marketplaceName,market)
  const result=codex('add',id)
  assert.equal(result.version,version)
  assert.ok(result.installedPath.startsWith(realpathSync(home)+'/'))
  assert.ok(codex('list','--marketplace',market).installed.some(p=>p.enabled&&p.pluginId===id))
  const base=join(result.installedPath,'skills/html-workbench')
  assert.ok(existsSync(join(base,'SKILL.md')))
  const actions=JSON.parse(execFileSync(process.execPath,[join(base,'scripts/personal.cjs'),'actions'],{env,cwd:scratch}))
  assert.ok(actions.includes('changeSpeed'))
  codex('remove',id)
  console.log('PASS · Codex install, listing, bundled helper and removal')
}finally{rmSync(scratch,{force:true,recursive:true})}
