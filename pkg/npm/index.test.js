import{test,expect}from'bun:test'
import{make}from'./core.js'
import{adjectives,nouns}from'./lists.js'
import{adjectiveNoun,imfeelinglucky}from'./index.js'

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

test('no noun ends in s',()=>expect(nouns.filter(w=>w.endsWith('s'))).toEqual([]))

test('imfeelinglucky gives a different name from the lists each time',()=>{
  const A=new Set(adjectives),N=new Set(nouns),l=Array.from({length:50},imfeelinglucky)
  for(const s of l){
    const[,a,n]=s.match(/^([A-Z][a-z]+)([A-Z][a-z]+)$/)
    expect(A.has(a)&&N.has(n)).toBe(true)
  }
  expect(new Set(l).size).toBeGreaterThan(45)
})

test('known names',()=>{
  expect(adjectiveNoun('hash')).toBe('BewitchedSeashore')
  expect(adjectiveNoun('')).toBe('HardwoodDaydream')
  expect(adjectiveNoun('abc')).toBe('PeppyShipwreck')
  expect(adjectiveNoun(new TextEncoder().encode('hash'))).toBe('BewitchedSeashore')
})
