# AdjectiveNoun

Hashes any input to a name made of an adjective and a noun, like `ResinousTurnstile`.
Every word is one people use today and easy to say. Built on [SpeckHashX](https://www.npmjs.com/package/speckhashx).

> **Beta.** Outputs are subject to change.

## Use

`npm i adjectivenoun@beta` (works in Node, Bun and browsers):

```js
import { adjectiveNoun } from 'adjectivenoun'

adjectiveNoun('hello')   // 'ResinousTurnstile'
adjectiveNoun('abc')     // 'PeltedArc'
adjectiveNoun('')        // 'AnthemicRevulsion'
adjectiveNoun(bytes)     // the name for those bytes
```

Strings are hashed as UTF-8, and an `ArrayBuffer`, typed array or `DataView` as its bytes.
The same input always gives the same name.

## How it works

There are 7,609 adjectives and 22,929 nouns, so 174,466,761 names.
SpeckHashX hashes the message to 4 bytes, and that number picks the adjective and the noun.
A number past the last whole pass over the names is thrown away and the message is hashed again, one byte longer.
That happens for 2.5% of messages and makes every name equally likely.

## Security

| Bits | Tries to find two messages with the same name | Tries to find a message for a given name |
|---|---|---|
| 27.4 | 2<sup>13.7</sup> | 2<sup>27.4</sup> |

A name is a label that is easy to read and say, not a fingerprint:
among 15,600 messages, two sharing a name is as likely as not.

## License

The code is [CC0 1.0](https://github.com/CRYPTOSOMA/AdjectiveNoun/blob/main/LICENSE): public domain.

The word lists are not: they come from [Wiktionary](https://en.wiktionary.org/), by its contributors, chosen with
[wordfreq](https://github.com/rspeer/wordfreq) by Robyn Speer, and stay under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
The details are in [THIRD_PARTY_NOTICES](https://github.com/CRYPTOSOMA/AdjectiveNoun/blob/main/THIRD_PARTY_NOTICES).
