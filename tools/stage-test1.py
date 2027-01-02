"""Stage HEAD in a separate gh-pages checkout, or verify a reviewed TEST-ID.
Does not push, modify production, or copy untracked files.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess

def git(*args):
    return subprocess.check_output(['git', *args])

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('pages', type=Path)
parser.add_argument('--verify', metavar='TEST-ID')
args = parser.parse_args()
pages = args.pages.resolve()
dest = pages/'dev/test1'
if (pages == Path.cwd() or dest.resolve() != dest or
        (pages/'CNAME').read_text().strip() != 'pairwords.xyz'):
    parser.error('Use a separate PairWords Pages checkout')
if git('-C', str(pages), 'status', '--porcelain') or git('status','--porcelain','-uno'):
    parser.error('Commit tracked changes and use a clean Pages checkout')
version = 'TEST-'+git('rev-parse','HEAD').decode().strip()[:7]
if args.verify and args.verify != version:
    parser.error('Source differs from reviewed version '+args.verify)

def runtime(name):
    return name.startswith(('packs/','sounds/')) or (
        '/' not in name and not name.startswith(('test','build-')) and
        (name.endswith(('.html','.mjs','.css','.json','.png')) or
         name in ('manifest.webmanifest','sw.js','SOURCES.txt')))

files = {s:git('show','HEAD:'+s) for s in git('ls-tree','-r','--name-only','HEAD').decode().splitlines() if runtime(s)}
files["effects.html"] = git("show","HEAD:tools/effects.html")
files["slime.html"] = git("show","HEAD:tools/slime.html")
files["touch.html"] = git("show","HEAD:tools/touch.html")
files["gloss.html"] = git("show","HEAD:tools/gloss.html")
files["growth.html"] = git("show","HEAD:tools/growth.html")
def replace(name, old, new):
    if files[name].count(old.encode()) != 1:
        parser.error('Unexpected release metadata in '+name)
    files[name] = files[name].replace(old.encode(), new.encode())

# Only page metadata, install identity and the cache version vary.
for name in files:
    if name.endswith('.html'):
        replace(name,'<title>','<meta name="robots" content="noindex,nofollow"><title>TEST | ')
release = re.search('id="version">([^<]+)',files['index.html'].decode())[1]
label = release+'.t'
if not args.verify:
    current = (dest/'index.html' if (dest/'index.html').exists() else pages/'index.html').read_text()
    previous = re.search(r'id="version">v([0-9.]+[0-9])', current)[1]
    if tuple(map(int,release[1:].split('.'))) <= tuple(map(int,previous.split('.'))):
        parser.error('Increase the version for every preview release')
replace('index.html','id="version">'+release,
        f'data-build="{version}" id="version">{label}')
replace('sw.js',"const version='"+release+"'","const version='"+version+"'")
replace('index.html','<meta name="google-adsense-account" content="ca-pub-4272297129427266">','')
manifest = json.loads(files['manifest.webmanifest'])
files['manifest.webmanifest'] = json.dumps(dict(manifest,name='PairWords TEST',short_name='PW TEST',scope='./',id='./')).encode()

tracked = {s.removeprefix('dev/test1/') for s in git('-C',str(pages),'ls-files','dev/test1/').decode().splitlines()}
for name in tracked | files.keys():
    path = dest/name
    if path.resolve()!=path:
        parser.error('Unexpected symlink: '+name)
    if args.verify:
        if name not in tracked or name not in files or path.read_bytes()!=files[name]:
            parser.error('Preview mismatch: '+name)
    elif name not in files:
        path.unlink()
    else:
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(files[name])
print('Verified' if args.verify else 'Staged',label,version,len(files),'files')
