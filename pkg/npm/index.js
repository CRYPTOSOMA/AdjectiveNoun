import{shx}from'speckhashx'
import{adjectives,nouns}from'./lists.js'
import{make}from'./core.js'

// Hashes a message to an AdjectiveNoun name. Every name is equally likely.
export const adjectiveNoun=make(adjectives,nouns,shx)
