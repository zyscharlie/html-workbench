"""Build the two host packages and a standalone skill from one source tree."""
from pathlib import Path
import json, subprocess
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
plugin = root/'plugins/html-workbench'
skill = plugin/'skills/html-workbench'
version = json.loads((root/'package.json').read_text())['version']
out = root/'dist'
out.mkdir(exist_ok=True)
files = [skill/'SKILL.md', skill/'package.json', skill/'agents/openai.yaml']
for folder in ('references','profiles','assets','scripts'):
    files += sorted(p for p in (skill/folder).iterdir() if p.suffix in {'.js','.cjs','.py','.md'})
def archive(label, base, sources):
    file = out/f'html-workbench-{label}-{version}.zip'
    with ZipFile(file,'w',compression=ZIP_DEFLATED) as z:
        for path in sources:
            if path.is_symlink() or not path.is_file():
                raise ValueError(path)
            z.write(path, path.relative_to(base))
    with ZipFile(file) as z:
        assert z.testzip() is None
        print(file.name, len(z.namelist()), 'files')
archive('codex',plugin,[plugin/'.codex-plugin/plugin.json',plugin/'assets/panes.svg',*files])
archive('skill',skill.parent,files)
subprocess.run(['npm','pack','--ignore-scripts','--silent','--pack-destination',str(out)],cwd=root,check=True)
