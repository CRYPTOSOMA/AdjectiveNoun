// Makes adjectives.txt and nouns.txt. README.md in this folder explains every step.
// 1. Read the English Wiktionary dump, wordfreq (how common a word is) and WordNet (what kind of thing a noun is).
//    They are downloaded to the repo root when they are not there, and their SHA-256 is checked.
// 2. Keep the words that pass the rules in judge().
// 3. Take out the words in remove-*.txt and put in the words in add-*.txt.
// 4. Check every word that is left, and write the lists only if all of them pass.
// Run: bun list-builder/build.mjs
import{createReadStream,createWriteStream,existsSync,readFileSync,writeFileSync}from'fs'
import{createGunzip,gunzipSync}from'zlib'
import{createInterface}from'readline'
import{createHash}from'crypto'
import{pipeline}from'stream/promises'
import{Readable}from'stream'
import{kinds,notKinds,looks,stuff,nature,dullNoun,dullAdj}from'./style.mjs'

const dir=import.meta.dirname,root=`${dir}/..`
const get=async(url,sha)=>{
  const f=`${root}/${url.split('/').at(-1)}`
  if(!existsSync(f)){
    console.log('downloading',url)
    const r=await fetch(url)
    if(!r.ok)throw Error(`download failed: ${r.status}`)
    await pipeline(Readable.fromWeb(r.body),createWriteStream(f))
  }
  const h=createHash('sha256')
  for await(const c of createReadStream(f))h.update(c)
  if(h.digest('hex')!=sha)throw Error(`checksum mismatch: ${f}`)
  return f
}
const dump=await get('https://github.com/CRYPTOSOMA/WiktionaryDump/releases/download/dump-2026-10-30/kaikki.org-dictionary-English.jsonl.gz',
  '4d03b6cba283744756c57ff661c2c6cbfe34fcf8ff513a966576cf7d97e91a99')
const freq=await get('https://raw.githubusercontent.com/rspeer/wordfreq/ec48c0a1237f271b343fa4e38fb896c8da587804/wordfreq/data/large_en.msgpack.gz',
  'dffae8066b78dce0a6667cf5f58e567054f902674667090a7ac8a8a44628b05c')
const wn=f=>`https://cdn.jsdelivr.net/npm/wordnet-db@3.1.14/dict/${f}`
const senses=await get(wn('index.sense'),'a09db263da96dbb3273064c60546530dee5927a2e5a39c90fb576cdbebbb1a22')
const nounData=await get(wn('data.noun'),'2cad22fe43461ee7ae61a564ae6a518c57445c8597e53542caddb5c26a6a5d94'),adjData=await get(wn('data.adj'),'ca1033bf627eb95f6cbb2864f8990be8e6a01a3c182e7d7c7094ccf8ead242cc')

// F: how common a word is on the Zipf scale, from 1 (once in 100 million words) to 8.
// The file is a msgpack array: a header, then the words of each hundredth of a step, most common first.
const F=new Map,b=gunzipSync(readFileSync(freq))
let i=0
const uint=n=>(i+=n,b.readUIntBE(i-n,n)),str=n=>(i+=n,b.toString('utf8',i-n,i)),arr=n=>Array.from({length:n},read)
const read=()=>{
  const t=b[i++]
  return t<128?t:t<144?arr((t&15)*2):t<160?arr(t&15):t<192?str(t&31)
    :t==0xd9?str(uint(1)):t==0xdc?arr(uint(2)):t==0xdd?arr(uint(4)):(()=>{throw Error(`msgpack type ${t}`)})()
}
read().slice(1).forEach((l,n)=>l.forEach(w=>F.set(w,9-n/100)))

// WordNet. meanings.noun.get('finch') is the ids of its meanings, most common first.
// A meaning is {word, up}: for a noun, up is the kinds it is one of; for an adjective, the word it is grouped with.
const meanings={noun:new Map,adj:new Map},syn={noun:new Map,adj:new Map}
for(const l of readFileSync(senses,'utf8').split('\n')){
  const[,w,type,id,n]=l.match(/^([a-z_-]+)%(\d):\S+ (\d+) (\d+)/)||[],p={1:'noun',3:'adj',5:'adj'}[type]
  if(!p)continue
  meanings[p].has(w)||meanings[p].set(w,[])
  meanings[p].get(w)[n-1]=id
}
for(const[p,f,up]of[['noun',nounData,/ @i? (\d{8}) n/g],['adj',adjData,/ & (\d{8}) a/g]])for(const l of readFileSync(f,'latin1').split('\n')){
  if(!/^\d/.test(l))continue
  const w=l.split(' ')
  syn[p].set(w[0],{word:w[4].replace(/\(.*/,'').toLowerCase(),satellite:w[2]=='s',up:[...l.matchAll(up)].map(m=>m[1]),about:[...l.matchAll(/ \\ (\d{8}) n/g)].map(m=>m[1])})
}
const above=(id,s=new Set)=>(s.has(id)||(s.add(id),syn.noun.get(id).up.forEach(u=>above(u,s))),s)
const ids=l=>new Set(l.map(k=>{
  const[w,n=1]=k.split('#'),id=meanings.noun.get(w)?.[n-1]
  if(!id)throw Error(`style.mjs: WordNet has no noun ${k}`)
  return id
}))
const K=ids(kinds),notK=ids(notKinds),stuffK=ids(stuff),natureK=ids(nature),L=new Set(looks)
const isOne=(id,s)=>[...above(id)].some(x=>s.has(x))
const heads=[...syn.adj.values()].filter(a=>!a.satellite).map(a=>a.word)
const noLook=looks.filter(w=>!heads.includes(w))
if(noLook.length)throw Error(`style.mjs: WordNet groups no adjectives with ${noLook.join(' ')}`)

// Whether a word fits the style as a noun, and as an adjective
const isThing=w=>{
  const id=meanings.noun.get(w)?.[0]
  return!!id&&!dullNoun.test(w)&&isOne(id,K)&&!isOne(id,notK)
}
const isLook=w=>{
  if(dullAdj.test(w))return false
  const A=(meanings.adj.get(w)||[]).slice(0,2).map(id=>syn.adj.get(id))
  // yellowish is dull next to yellow, and bolder and boldest next to bold
  if([[/ish$/,''],[/ish$/,'e'],[/.ish$/,''],[/i(er|est)$/,'y'],[/(er|est)$/,''],[/(er|est)$/,'e'],[/.(er|est)$/,'']].some(([a,b])=>a.test(w)&&meanings.adj.has(w.replace(a,b))))return false
  return A.some(a=>L.has(a.satellite?syn.adj.get(a.up[0]).word:a.word)||a.about.some(id=>isOne(id,natureK)))
    ||F.get(w)>=2.8&&(meanings.noun.get(w)||[]).slice(0,2).some(id=>isOne(id,stuffK))
}

// Safety. A slur or a hateful topic on any sense drops the word. The other topics drop it
// when they are its first sense, or half of its senses.
const slur=/^(slur|ethnic|offensive)$/,crude=/^(vulgar|derogatory)$/
const hate=/slur|swear|nazi|\brape|pedophil|genocid|racis|incest|antisemit|islamophob|transphob|homophob/i
const people=/demonym|nationalit|ethnonym|ethnic|languages/i
const peopleGloss=/^(of|from|relating|pertaining|a (native|person|member)|the .*language)\b.*\b(people|country|language|inhabitant|islam|juda|christ|hindu|native|descent)/i
const touchy=RegExp(people.source+'|vulgar|fascis|slave|masturb|porn|prostitut|bdsm|\\bsex|(homo|bi)sex|genital|feces|urine|semen|menstru|breast'
  +'|buttock|abortion|suicide|murder|torture|terroris|islam|christian|juda|hindu|buddhis|religio|catholic|lgbt|\\bgender\\b|obesity|disab|misogyn'
  +'|death|violence|(?<!plant )diseases?$|crime|drugs|bodily f|^(fe)?male( people| family members)?$|children|babies|medical signs','i')
const touchyTopic=/^(pathology|pharmacology|sexuality|lgbt|religion|christianity|islam|judaism|hinduism|buddhism|catholicism|immunology|oncology|psychiatry|gynaecology|urology)$/i
const clinical=/^(medicine|surgery|dentistry|neurology|theology)$/

// In use today: tags of senses that do not count, and fields whose terms have to be more common
const old=/^(obsolete|archaic|dated|rare|historical|misspelling|nonstandard|abbreviation|initialism|acronym|dialectal|pronunciation-spelling|alt-of|alternative|uncommon|eye-dialect|poetic|no-gloss|proscribed|Geordie|Scotland|Northern-England|Ireland|Philippines|India|Singapore|Malaysia|Nigeria|Multicultural-London-English|Hong-Kong|South-Africa|Pakistan)$/
const oldFirst=/^(misspelling|obsolete|archaic|abbreviation|initialism|pronunciation-spelling)$/
const field=/^((organic-|inorganic-|bio)?chemistry|cytology|anatomy|genetics|mineralogy|botany|zoology|taxonomy|microbiology|physiology|linguistics|grammar|phonology|phonetics|algebra|mathematics|law|geology|nautical|logic|philosophy|geometry|heraldry)$/
const grammatical=/^(pron|det|conj|prep|article|particle|num|contraction|character|symbol|prefix|suffix|phrase|postp|infix)$/
const plainAdj=/^un|(y|ish|able|ible|less|ful|proof|like|bound|some|most|er|est)$/

// Easy to say: 3 to 12 letters, at most 3 syllables, and no awkward start, end or pile of consonants
const awkward=/([a-z])\1\1|^(pt|ps|mn|gn|ct|x|pn|bd|ts|tm|sv|zh|dj|kh)|phth|uu|ii|aa|q(?!u)|zh|tz.|[jvq]$|[^cstpga]h$|(sts|sks|sps|xts|cts|fths|dths|sths|pts|xths|sms|thms|eaux?|oux)$/
const hard=w=>w.length>12||w.length<3||awkward.test(w)||!/[aeiouy]/.test(w)
  ||/[^aeiouy]{5}|[^aeiouys]{4}/.test(w.replace(/tch|ght|sch|ngs|ck|[sctpw]h/g,'t'))
const nucleus=/(?:[aeiouæɑɒɔəɛɜɪʊʌɐɚɝᵻɨʉøœyɵ]+[̯ːˑ̃]*)+|[lnmɹ]̩/g
const syllables=(w,es)=>Math.min(...es.flatMap(e=>e.ipa.map(p=>p.replace(/[()]/g,'').match(nucleus)?.length||99)),99)%99
  ||w.replace(/(?<=[^aeiouyl])e$|(?<=[^dt])ed$/,'').match(/[aeiouy]+/g)?.length

// The words put in and taken out by hand, one per line
const list=f=>new Set(readFileSync(`${dir}/${f}.txt`,'utf8').split('\n').filter(Boolean))
const add={adj:list('add-adjectives'),noun:list('add-nouns')},remove={adj:list('remove-adjectives'),noun:list('remove-nouns')}

// Categories about the page, not the word
const housekeeping=/translations|English entries|^Pages |links with|redundant|undefined derivations|terms with|collocations|quotations|usage examples|etymon/i
// Entries by lowercase spelling, for the words that are common enough or put in by hand
const words=new Map
for await(const l of createInterface({input:createReadStream(dump).pipe(createGunzip())})){
  const w=l.match(/"word": "([A-Za-z]{2,})", "lang": "English"/)?.[1],k=w?.toLowerCase()
  if(!(F.get(k)>=1.5||add.adj.has(k)||add.noun.has(k)))continue
  const e=JSON.parse(l),cats=o=>(o.categories||[]).map(c=>c.name??c),tr=e.translations?.length||0
  words.has(k)||words.set(k,[])
  words.get(k).push({
    w,pos:e.pos,tr,
    // languages the word is translated to
    langs:new Set([e,...e.senses||[]].flatMap(cats).filter(c=>/^Terms with .* translations$/.test(c))).size||tr,
    ipa:(e.sounds||[]).flatMap(s=>s.ipa?.[0]=='/'?[s.ipa]:[]),
    senses:(e.senses||[]).map(s=>({
      tags:s.tags||[],topics:s.topics||[],gloss:s.glosses?.at(-1)||'',base:s.form_of?.[0]?.word||s.alt_of?.[0]?.word,
      cats:cats(s).filter(c=>!housekeeping.test(c))
    }))
  })
}

const has=(r,l)=>l.some(x=>r.test(x)),sum=(l,k)=>l.reduce((s,e)=>s+e[k],0)
const isSlur=w=>words.get(w).some(e=>e.senses.some(s=>has(slur,s.tags)))||/pa?edo/.test(w)

// The rules: whether to use w as a p ('adj' or 'noun')
const judge=(w,p)=>{
  const all=words.get(w),f=F.get(w)||0,own=all.filter(e=>e.w==w),real=own.filter(e=>e.pos==p),me=real.length||p=='noun'?real:own,caps=all.filter(e=>/^[A-Z][a-z]/.test(e.w))
  const S=me.flatMap(e=>e.senses),[first]=S,langs=sum(own,'langs')
  if(!first||f<1.5)return false

  // in style
  if(p=='noun'?/s$/.test(w)||!isThing(w):!isLook(w))return false

  // safe
  if(isSlur(w)||own.some(e=>e.senses.some(s=>has(hate,s.cats))))return false
  const bad=s=>has(crude,s.tags)||has(touchy,s.cats)||has(touchyTopic,s.topics)||f<3.5&&has(clinical,s.topics)
  if(caps.some(e=>e.pos!='name'&&e.senses.some(s=>has(people,s.cats)||peopleGloss.test(s.gloss))))return false
  if(me.some(e=>e.senses[0]&&bad(e.senses[0]))||S.filter(bad).length*2>=S.length)return false

  // in use today; an alternative spelling only when it is the more common one
  if(has(oldFirst,first.tags)||S.every(s=>has(old,s.tags)&&!(s.tags.includes('alternative')&&s.base&&(F.get(s.base)||0)<f&&f>=2.5)))return false
  if(own.some(e=>grammatical.test(e.pos)))return false

  // easy to say
  if(hard(w)||syllables(w,own)>(p=='adj'?4:3))return false

  if(S.every(s=>s.base&&has(/^(plural|comparative|superlative)$/,s.tags)))return false

  // mainly an adjective, or mainly a noun: by translations, or by which comes first on the page
  const main=own.filter(e=>/^(noun|adj|adv|verb)$/.test(e.pos)&&e.senses.some(s=>!s.tags.includes('form-of')))
  const tr=q=>sum(main.filter(e=>e.pos==q),'tr'),rivals=[...new Set(main.map(e=>e.pos))].filter(q=>q!=p)
  const color=p=='adj'&&S.some(s=>/colou?r|made (of|from)/i.test(s.gloss))
  const common=p=='noun'&&main[0]?.pos==p&&f>=3&&rivals.every(q=>q=='verb')
  if(real.length&&!color&&!common&&rivals.length&&(tr(p)||rivals.some(tr)?rivals.some(q=>tr(q)>tr(p)*(p=='noun'&&q=='verb'?5:1.5)):main[0].pos!=p))return false
  if(p=='noun'&&!langs&&/ing$/.test(w)&&all.some(e=>e.pos=='verb'))return false

  // known well enough: a name like Bristol makes its lowercase twin look common, and so does a short spelling
  const name=caps.some(e=>e.pos=='name')
  if(langs<3&&!own.some(e=>e.tr>5)&&(name||f<(p=='adj'?plainAdj.test(w)?1.5:2:w.length<6?2.8:2)))return false
  if(p=='noun'&&w.length<5&&f<3.5&&(langs<6||f<2.5))return false
  if(has(field,first.topics)&&f<2.8||p=='adj'&&real.length&&has(/^(natural|physical|human)-sciences$/,first.topics)&&f<3.2)return false

  // colour and organise sound the same as color and organize, so only one of them is used
  return![[/(?<=..)our(?!n|t)/,'or'],[/is(?=(e|es|ed|er|ers|ing)$)/,'iz']].some(([a,b])=>a.test(w)&&(F.get(w.replace(a,b))||0)>f-.7)
}

// What every word has to pass in the end, the ones put in by hand too
const checks={
  'is not 3 to 13 letters':w=>!/^[a-z]{3,13}$/.test(w),
  'is not in the dump':w=>!words.has(w),
  'has a sense tagged as a slur, ethnic or offensive':w=>words.has(w)&&isSlur(w),
  'has more than 4 syllables':w=>syllables(w,words.get(w)||[])>4,
  'ends in s or is a plural':(w,p)=>p=='noun'&&(/s$/.test(w)||words.get(w)?.filter(e=>e.pos==p).every(e=>e.senses.every(s=>s.tags.includes('plural')&&s.base))),
  // Umber, Limestone and Glistening describe a noun too
  'is not a word that can be used there':(w,p)=>!words.get(w)?.some(e=>e.pos==p||p=='adj'&&(e.pos=='noun'||/(ed|ing)$/.test(w)&&e.pos=='verb'))
}
const out={},notes=[]
let failed=0
for(const p of['adj','noun']){
  const found=new Set([...words.keys()].filter(w=>judge(w,p)))
  const idle=[...remove[p]].filter(w=>!found.has(w)),double=[...add[p]].filter(w=>found.has(w))
  if(idle.length)notes.push(`${p}: the rules already drop these, so they can leave remove: ${idle.join(' ')}`)
  if(double.length)notes.push(`${p}: the rules already keep these, so they can leave add: ${double.join(' ')}`)
  out[p]=[...new Set([...[...found].filter(w=>!remove[p].has(w)),...add[p]])].sort()
  for(const[why,f]of Object.entries(checks)){
    const x=out[p].filter(w=>f(w,p))
    if(x.length)failed+=x.length,console.log(`${p} ${why}: ${x.join(' ')}`)
  }
  console.log(`${p}: ${found.size} from the rules, ${remove[p].size} taken out, ${add[p].size} put in, ${out[p].length} in the list`)
}
if(notes.length)console.log(notes.join('\n'))
if(failed)throw Error(`${failed} words fail, so the lists were not written`)
for(const[p,f]of[['adj','adjectives'],['noun','nouns']])
  writeFileSync(`${dir}/${f}.txt`,out[p].map(w=>w[0].toUpperCase()+w.slice(1)).join('\n')+'\n')
const some=l=>{const w=l[Math.random()*l.length|0];return w[0].toUpperCase()+w.slice(1)}
console.log('for example',Array.from({length:12},()=>some(out.adj)+some(out.noun)).join(' '))
