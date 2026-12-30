// Writes adjectives.txt and nouns.txt next to this script, from the English Wiktionary dump and the
// wordfreq list of how common each English word is. Both are downloaded to the repo root when they
// are not there, and their SHA-256 is checked.
// A word has to be safe, in use today and easy to say: judge() is the rules, in order.
// leave-out.txt holds words left out by hand, keep.txt words the topic rules would drop by accident.
// Run: bun list-builder/build.mjs
import{createReadStream,createWriteStream,existsSync,readFileSync,writeFileSync}from'fs'
import{createGunzip,gunzipSync}from'zlib'
import{createInterface}from'readline'
import{createHash}from'crypto'
import{pipeline}from'stream/promises'
import{Readable}from'stream'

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
const syllables=(w,ipa)=>ipa.map(p=>p.replace(/[()]/g,'').match(nucleus)?.length).find(n=>n)
  ??w.replace(/(?<=[^aeiouyl])e$|(?<=[aeiouy][^aeiouylcsgzx])es$|(?<=[^dt])ed$/,'').match(/[aeiouy]+/g)?.length

// Categories about the page, not the word
const housekeeping=/translations|English entries|^Pages |links with|redundant|undefined derivations|terms with|collocations|quotations|usage examples|etymon/i
// Entries by lowercase spelling, for the words wordfreq knows
const words=new Map
for await(const l of createInterface({input:createReadStream(dump).pipe(createGunzip())})){
  const w=l.match(/"word": "([A-Za-z]{2,})", "lang": "English"/)?.[1],k=w?.toLowerCase()
  if(!(F.get(k)>=1.5))continue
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

const list=f=>new Set(readFileSync(`${dir}/${f}.txt`,'utf8').trim().split('\n'))
const leaveOut=list('leave-out'),keep=list('keep')
const has=(r,l)=>l.some(x=>r.test(x)),sum=(l,k)=>l.reduce((s,e)=>s+e[k],0)

// true to use w as a p ('adj' or 'noun'), false not to, or the base word when w is one of its forms
const judge=(w,p)=>{
  const all=words.get(w),f=F.get(w),own=all.filter(e=>e.w==w),me=own.filter(e=>e.pos==p),caps=all.filter(e=>/^[A-Z][a-z]/.test(e.w))
  const S=me.flatMap(e=>e.senses),[first]=S,langs=sum(own,'langs')
  if(!first)return false

  // safe
  if(leaveOut.has(w)||/pa?edo/.test(w))return false
  if(all.some(e=>e.senses.some(s=>has(slur,s.tags)))||own.some(e=>e.senses.some(s=>has(hate,s.cats))))return false
  if(!keep.has(w)){
    const bad=s=>has(crude,s.tags)||has(touchy,s.cats)||has(touchyTopic,s.topics)||f<3.5&&has(clinical,s.topics)
    if(caps.some(e=>e.pos!='name'&&e.senses.some(s=>has(people,s.cats)||peopleGloss.test(s.gloss))))return false
    if(me.some(e=>e.senses[0]&&bad(e.senses[0]))||S.filter(bad).length*2>=S.length)return false
  }

  // in use today; an alternative spelling only when it is the more common one
  if(has(oldFirst,first.tags)||S.every(s=>has(old,s.tags)&&!(s.tags.includes('alternative')&&s.base&&(F.get(s.base)||0)<f&&f>=2.5)))return false

  if(own.some(e=>grammatical.test(e.pos)))return false

  if(hard(w)||syllables(w,own.flatMap(e=>e.ipa))>3)return false
  if(S.every(s=>s.base&&has(/^(plural|comparative|superlative)$/,s.tags)))return first.base

  // mainly an adjective, or mainly a noun: by translations, or by which comes first on the page
  const main=own.filter(e=>/^(noun|adj|adv|verb)$/.test(e.pos)&&e.senses.some(s=>!s.tags.includes('form-of')))
  const tr=q=>sum(main.filter(e=>e.pos==q),'tr'),rivals=[...new Set(main.map(e=>e.pos))].filter(q=>q!=p)
  const color=p=='adj'&&S.some(s=>/colou?r|made (of|from)/i.test(s.gloss))
  const common=p=='noun'&&main[0]?.pos==p&&f>=3&&rivals.every(q=>q=='verb')
  if(!color&&!common&&rivals.length&&(tr(p)||rivals.some(tr)?rivals.some(q=>tr(q)>tr(p)*(p=='noun'&&q=='verb'?5:1.5)):main[0].pos!=p))return false
  if(p=='noun'&&!langs&&/ing$/.test(w)&&all.some(e=>e.pos=='verb'))return false

  // known well enough: a name like Bristol makes its lowercase twin look common, and so does a short spelling
  const name=caps.some(e=>e.pos=='name')
  if(langs<3&&!own.some(e=>e.tr>5)&&(name||f<(p=='adj'?plainAdj.test(w)?1.5:2:w.length<6?2.8:2)))return false
  if(p=='noun'&&w.length<5&&f<3.5&&(langs<6||f<2.5))return false
  if(has(field,first.topics)&&f<2.8||p=='adj'&&has(/^(natural|physical|human)-sciences$/,first.topics)&&f<3.2)return false

  // colour and organise sound the same as color and organize, so only one of them is used
  return![[/(?<=..)our(?!n|t)/,'or'],[/is(?=(e|es|ed|er|ers|ing)$)/,'iz']].some(([a,b])=>a.test(w)&&(F.get(w.replace(a,b))||0)>f-.7)
}

for(const[f,p]of[['adjectives','adj'],['nouns','noun']]){
  const v=new Map([...words.keys()].map(w=>[w,judge(w,p)]))
  const l=[...v].filter(([w,r])=>r===true||r&&v.get(r)===true&&(p=='noun'||F.get(w)>=2))
    .map(([w])=>w[0].toUpperCase()+w.slice(1)).sort()
  writeFileSync(`${dir}/${f}.txt`,l.join('\n')+'\n')
  console.log(l.length,f)
}
