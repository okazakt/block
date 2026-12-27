import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL('./packs/'+name+'.json',import.meta.url)))
const index=Object.fromEntries(Object.keys(read('counts')).map(k=>[k,read(k).map(row=>row.slice(0,2))]))
writeFileSync(new URL('./packs/progress.json',import.meta.url),JSON.stringify(index))
