import{shx}from'speckhashx'
import{adjectives,nouns}from'./lists.js'
import{make}from'./core.js'

// Hashes a message to a name. Every name is equally likely.
export const adjectiveNoun=make(adjectives,nouns,shx)

// A random name: the hash of 32 random bytes
export const imfeelinglucky=()=>adjectiveNoun(crypto.getRandomValues(new Uint8Array(32)))
