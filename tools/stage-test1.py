"""Run from a committed source checkout with a separate clean gh-pages worktree as argument.
Publish only dev/test1 on gh-pages. Preserve dev/ when promoting approved root files.
"""
import json, pathlib, re, subprocess, sys
def git(*args):
    return subprocess.check_output(['git', *args])
pages = pathlib.Path(sys.argv[1]).resolve()
dest = pages/'dev/test1'
assert pages != pathlib.Path.cwd() and (pages/'CNAME').read_text().strip()=='pairwords.xyz'
assert not git('-C',str(pages),'status','--porcelain')
assert dest.resolve()==dest
version='TEST-'+git('rev-parse','--short=7','HEAD').decode().strip()
files = {s for s in git('ls-tree','-r','--name-only','HEAD').decode().splitlines()
         if (s.startswith(('packs/','sounds/')) or
             ('/' not in s and not s.startswith(('test','build-')) and
              (s.endswith(('.html','.mjs','.css','.json','.png')) or s in ('manifest.webmanifest','sw.js','SOURCES.txt'))))}
for old in git('-C',str(pages),'ls-files','dev/test1/').decode().splitlines():
    if old.removeprefix('dev/test1/') not in files:
        (pages/old).unlink()
for name in files:
    path=dest/name
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(git('show','HEAD:'+name))
def edit(name,old,new):
    path=dest/name
    text=path.read_text()
    if text.count(old)!=1: raise ValueError((name,old))
    path.write_text(text.replace(old,new))
for name in files:
    if name.endswith('.html'):
        edit(name,'<title>','<meta name="robots" content="noindex,nofollow"><title>TEST | ')
release=re.search('id="version">([^<]+)',(dest/'index.html').read_text())[1]
edit('index.html','id="version">'+release,'style="background:#ffe466" id="version">'+version)
edit('sw.js',"const version='"+release+"'","const version='"+version+"'")
edit('index.html','<meta name="google-adsense-account" content="ca-pub-4272297129427266">','')
edit('telemetry.mjs',"const eligible=['JP','EN','KO'].includes(language)",'const eligible=false')
# Analysis, install preferences and movie storage already use location.pathname.
for name,key in [('app.mjs','drop1'),('custom.mjs','pairwords:custom:v1'),('sound.mjs','pairwords-sound-1'),('appearance.mjs','pairwords-look-')]:
    edit(name,"'"+key+"'","'dev/test1:"+key+"'")
# A production worker may control the first navigation until the nested worker claims it.
edit('app.mjs',"sw.addEventListener('message',({data})=>{","""sw.addEventListener('message',({data,source})=>{
  if(source?.scriptURL!==new URL('./sw.js',location.href).href)return""")
manifest=dest/'manifest.webmanifest'
manifest.write_text(json.dumps(dict(json.loads(manifest.read_text()),name='PairWords TEST',short_name='PW TEST',scope='./',id='./')))
print(version,len(files))
