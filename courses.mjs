import {senseDeck} from './engine.mjs'

export const courses=[
 [11,'こども はじめて','E1'],[12,'こども くらし','E2'],[13,'こども うごき','E3'],
 [21,'小学生 基礎','P1'],[22,'小学生 発展','P2'],
 [31,'中学 基礎','J1'],[32,'中学 標準','J2'],[33,'中学 発展','J3'],[34,'中学 すべて','J1 J2 J3'],
 [41,'高校 基礎','H1'],[42,'高校 標準','H2'],[43,'高校 発展','H3'],[44,'高校 すべて','H1 H2 H3'],
 [51,'大人の入門','P1 P2'],[52,'日常英語','J1 J2'],
 [61,'不規則動詞','V'],[62,'マニアック多義語','R'],[70,'中高＋特別編','J1 J2 J3 H1 H2 H3 R V']
]
export function buildCourse(id,parts,conflicts,senses){
 const seen=new Set(),rows=[]
 for(const [english,japanese,excluded] of parts.flat()){
  const key=JSON.stringify([english,japanese])
  if(seen.has(key))continue
  seen.add(key)
  rows.push({english,japanese,level:id,blocked:excluded?excluded.split('|'):[]})
 }
 return senseDeck(rows,id,conflicts,{...senses,extra:{}},true)
}
