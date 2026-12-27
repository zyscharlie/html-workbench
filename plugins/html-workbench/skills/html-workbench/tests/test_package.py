from pathlib import Path
import json, subprocess, sys, tempfile, wave
P=Path(__file__).resolve().parents[1]
F=P/'evals/fixtures'
def read(path):return json.loads(path.read_text(encoding='utf-8'))
def run(*args, ok=True):
    proc=subprocess.run([sys.executable,*map(str,args)],capture_output=True,text=True)
    assert (proc.returncode==0)==ok,proc.stderr
    return json.loads(proc.stdout) if ok else None
E=read(F/'expected.json');ev=read(P/'evals/evals.json')
for task in ev['evals']:
    assert task['files'] and all((P/f).is_file() for f in task['files'])
assert len(read(F/'ab34.json')['items'])==34
assert len(read(F/'large10000.json')['items'])==10000
assert not read(F/'empty.json')['items']
assert len({x['id'] for x in read(F/'duplicate.json')['items']})==1
if 'audit328' in E:
    rows=read(F/'audit328.json')['records'];expected=E['audit328'];assert len(rows)==expected['n']==328
    for field in ('offline','export','print'):
        assert sum(not r[field] for r in rows)==expected[field+'_missing']
        for c,v in expected['by_category'].items():
            subset=[r for r in rows if r['category']==c];assert len(subset)==v['n'];assert sum(not r[field] for r in subset)==v[field+'_missing']
    rows=read(F/'paired34.json')['records'];v=E['paired34'];paired=[r for r in rows if r['A'] is not None and r['B'] is not None]
    for k in ('A','B'):
        assert sum(r[k] is not None for r in rows)==v[k+'_valid'];assert sum(r[k]==1 for r in rows)==v[k+'_pass'];assert sum(r[k]==1 for r in paired)==v['common_'+k+'_pass']
    assert len(paired)==v['common_n'];assert sum(r['A']==r['B'] for r in paired)==v['ties']
    for k,other in [('A','B'),('B','A')]:assert sum(r[k]==1 and r[other]==0 for r in paired)==v['common_'+k+'_only']
    axis,lock='structure','阅读器'
else:
    with wave.open(str(F/'tones.wav')) as wav:assert wav.getnframes()/wav.getframerate()==3
    for name,n in [('segments.json',3),('segments1001.json',1001)]:
        rows=read(F/name)['items'];assert len(rows)==n;assert all(0<=r['start']<r['end']<=3 for r in rows)
    axis,lock='layout','单栏'
script=P/'scripts/style_seed.py';args=(script,'--seed','qa','--'+axis,lock,'--allow','theme=Arctic Frost')
a=run(*args);assert a==run(*args) and a[axis]==lock and a['theme']=='Arctic Frost' and not a['candidate_only']
with tempfile.TemporaryDirectory() as d:
    old=Path(d)/'old.json';old.write_text(json.dumps(a,ensure_ascii=False));b=run(script,'--reuse',old,'--'+axis,lock);assert all(a[k]==b[k] for k in a if k in b and k not in ('reused',))
    b=run(script,'--seed','qa2','--'+axis,lock,'--avoid',old,'--min-diff',3);assert b[axis]==lock;assert sum(a[k]!=b[k] for k in a if k in b and k not in ('seed','candidate_only','structure_locked',axis))>=3
    run(script,'--seed','qa','--'+axis,lock,'--allow',axis+'=不存在',ok=False)
    contract=Path(d)/'contract.json';contract.write_text(json.dumps({'contract_version':2,'artifact_type':ev['skill_name'].replace('html-',''),'objective':'qa','profiles':[],'modalities':[],'input':{},'output':{},'requirements':[{'id':'r','level':'MUST','rule':'x','test':'y'}],'not_applicable':[],'assumptions':[],'blockers':[],'delivery':{'mode':'single-file'}}));assert run(P/'scripts/validate_contract.py',contract)['status']=='pass';contract.write_text('{}');run(P/'scripts/validate_contract.py',contract,ok=False)
print('PASS package: fixed fixtures, expected results, style constraints, contract validation')
