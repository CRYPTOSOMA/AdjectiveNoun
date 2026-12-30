import{test,expect}from'bun:test'
import{readFileSync}from'fs'
import{make}from'./core.js'
import{adjectives,nouns}from'./lists.js'
import{adjectiveNoun}from'./index.js'

const words=(n,c)=>Array.from({length:n},(_,i)=>c+String.fromCharCode(97+i))
// Runs every value k bytes can take through the hash and counts the names; `out` counts the values thrown away
const shares=(A,S,k)=>{
  const c={},stop={}
  let v=0,out=0
  const f=make(A,S,(m,n)=>{
    if(n>k)throw stop
    return Uint8Array.from({length:k},(_,i)=>v/256**(k-1-i)&255)
  })
  for(;v<256**k;v++)try{
    const s=f('')
    c[s]=(c[s]||0)+1
  }catch(e){
    if(e!=stop)throw e
    out++
  }
  return{names:Object.keys(c).length,counts:[...new Set(Object.values(c))],out}
}

test('one byte: 6 names get 42 values each and 4 values are thrown away',()=>
  expect(shares(words(3,'A'),words(2,'X'),1)).toEqual({names:6,counts:[42],out:4}))

test('two bytes: 300 names get 218 values each and 136 values are thrown away',()=>
  expect(shares(words(20,'A'),words(15,'X'),2)).toEqual({names:300,counts:[218],out:136}))

test('a thrown-away value asks again for one byte more',()=>{
  const asked=[]
  const f=make(words(3,'A'),words(2,'X'),(m,n)=>(asked.push(n),n<3?Uint8Array.of(255,255):Uint8Array.of(7,0,0)))
  expect(f('')).toBe('AaXb')
  expect(asked).toEqual([1,2,3])
})

test('the lists hold unique Capitalised words',()=>{
  for(const l of[adjectives,nouns]){
    expect(new Set(l).size).toBe(l.length)
    expect(l.every(w=>/^[A-Z][a-z]+$/.test(w))).toBe(true)
  }
})

test('the lists hold nothing that was left out by hand',()=>{
  const out=new Set(readFileSync(`${import.meta.dirname}/../../list-builder/leave-out.txt`,'utf8').trim().split('\n'))
  expect([...adjectives,...nouns].filter(w=>out.has(w.toLowerCase())||/pa?edo/i.test(w))).toEqual([])
})

test('known names',()=>{
  expect(adjectiveNoun('hash')).toBe('MundaneLea')
  expect(adjectiveNoun('')).toBe('AnthemicRevulsion')
  expect(adjectiveNoun('abc')).toBe('PeltedArc')
  expect(adjectiveNoun(new TextEncoder().encode('hash'))).toBe('MundaneLea')
})
