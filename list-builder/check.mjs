// Checks adjectives.txt and nouns.txt, the hand-picked lists, against the English Wiktionary dump.
// To add or remove a word, edit the list and run this. It prints every word that breaks a rule and fails.
// Run: bun list-builder/check.mjs
import{createReadStream,createWriteStream,existsSync,readFileSync}from'fs'
import{createGunzip}from'zlib'
import{createInterface}from'readline'
import{createHash}from'crypto'
import{pipeline}from'stream/promises'
import{Readable}from'stream'

const dir=import.meta.dirname
const name='kaikki.org-dictionary-English.jsonl.gz'
const url=`https://github.com/CRYPTOSOMA/WiktionaryDump/releases/download/dump-2026-10-30/${name}`
const sha='4d03b6cba283744756c57ff661c2c6cbfe34fcf8ff513a966576cf7d97e91a99'
const dump=`${dir}/../${name}`

if(!existsSync(dump)){
  console.log('downloading',url)
  const r=await fetch(url)
  if(!r.ok)throw Error(`download failed: ${r.status}`)
  await pipeline(Readable.fromWeb(r.body),createWriteStream(dump))
}
const h=createHash('sha256')
for await(const c of createReadStream(dump))h.update(c)
if(h.digest('hex')!=sha)throw Error('dump checksum mismatch')

const lists=Object.fromEntries([['adj','adjectives'],['noun','nouns']].map(([p,f])=>[p,readFileSync(`${dir}/${f}.txt`,'utf8').trim().split('\n')]))
const used=new Set(Object.values(lists).flat().map(w=>w.toLowerCase())),words=new Map
for await(const l of createInterface({input:createReadStream(dump).pipe(createGunzip())})){
  const w=l.match(/"word": "([A-Za-z]+)", "lang": "English"/)?.[1],k=w?.toLowerCase()
  if(!used.has(k))continue
  words.has(k)||words.set(k,[])
  words.get(k).push({...JSON.parse(l),w})
}

// Syllables are the vowel sounds of the shortest pronunciation, or groups of vowel letters when there is none
const sounds=/(?:[aeiouæɑɒɔəɛɜɪʊʌɐɚɝᵻɨʉøœyɵ]+[̯ːˑ̃]*)+|[lnmɹ]̩/g
const syllables=(k,es)=>Math.min(...es.flatMap(e=>e.sounds||[]).flatMap(s=>s.ipa?.[0]=='/'?[s.ipa.replace(/[()]/g,'').match(sounds)?.length||99]:[]),99)%99
  ||k.replace(/(?<=[^aeiouyl])e$/,'').match(/[aeiouy]+/g)?.length

const rules={
  'is not one capitalised word of 3 to 13 letters':w=>!/^[A-Z][a-z]{2,12}$/.test(w),
  'has a sense tagged as a slur, ethnic or offensive':(w,p,all)=>all.some(e=>e.senses?.some(s=>s.tags?.some(t=>/^(slur|ethnic|offensive)$/.test(t)))),
  'contains pedo or paedo':w=>/pa?edo/i.test(w),
  'has more than 4 syllables':(w,p,all)=>syllables(w.toLowerCase(),all)>4,
  // Umber, Limestone and Glistening describe a noun too
  'is not a word that can be used there':(w,p,all)=>!all.some(e=>e.pos==p||p=='adj'&&(e.pos=='noun'||/(ed|ing)$/.test(w)&&e.pos=='verb')),
  'ends in s':(w,p)=>p=='noun'&&/s$/.test(w),
  'is a plural':(w,p,all)=>p=='noun'&&all.filter(e=>e.pos==p).every(e=>e.senses?.every(s=>s.tags?.includes('plural')&&s.form_of))
}
let bad=0
for(const[p,l]of Object.entries(lists)){
  if(l.join()!=[...new Set(l)].sort().join())bad++,console.log(p,'list is not sorted, or has a word twice')
  for(const[why,f]of Object.entries(rules)){
    const x=l.filter(w=>f(w,p,words.get(w.toLowerCase())||[]))
    if(x.length)bad+=x.length,console.log(`${p} ${why}: ${x.join(' ')}`)
  }
  console.log(l.length,p=='adj'?'adjectives':'nouns')
}
process.exit(bad?1:0)
