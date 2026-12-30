# AdjectiveNoun

Hashes any input to a name made of an adjective and a noun, like `ResinousTurnstile`, with every name equally likely.
Every word is one people use today and easy to say, and slurs and hateful words are left out.
Built on [SpeckHashX](https://github.com/CRYPTOSOMA/SpeckHashX), and the sibling of [AdjectiveSurname](https://github.com/CRYPTOSOMA/AdjectiveSurname).

> **Beta.** Outputs are subject to change.

`GildedHeroes` `MulberryBalladeer` `FuzzyBirthmarks` `SnowyWrinkle` `StellarRoosters` `LayeredTheater` `BraveSoulmate` `ToastyThunderstorm`

## Use

The npm package is in `pkg/npm/` (`adjectivenoun`, not published yet):

```js
import { adjectiveNoun } from 'adjectivenoun'

adjectiveNoun('hello')   // 'ResinousTurnstile'
adjectiveNoun('abc')     // 'PeltedArc'
```

Strings are hashed as UTF-8, and an `ArrayBuffer`, typed array or `DataView` as its bytes.

## How it works

There are 7,609 adjectives and 22,929 nouns, so 174,466,761 names, which is 27.4 bits.
SpeckHashX hashes the message to 4 bytes, and that number picks the adjective and the noun.
A number past the last whole pass over the names is thrown away and the message is hashed again, one byte longer.
That happens for 2.5% of messages and makes every name equally likely. The code is [`pkg/npm/core.js`](../pkg/npm/core.js).

A name is a label that is easy to read and say, not a fingerprint:
among 15,600 messages, two sharing a name is as likely as not.

## The lists

| File | What |
|---|---|
| [`list-builder/adjectives.txt`](../list-builder/adjectives.txt) | 7,609 adjectives, one per line |
| [`list-builder/nouns.txt`](../list-builder/nouns.txt) | 22,929 nouns, singular and plural, one per line |
| [`list-builder/leave-out.txt`](../list-builder/leave-out.txt) | Words left out by hand |
| [`list-builder/keep.txt`](../list-builder/keep.txt) | Harmless words a topic rule would drop, like `heaven` and `tail` |

A word's line number is its index in the hash, so a change to a list changes the names.

[`list-builder/build.mjs`](../list-builder/build.mjs) makes both from the English Wiktionary dump of 2026-10-30
and the [wordfreq](https://github.com/rspeer/wordfreq) list of how common each word is. A word is kept when it is:

**Safe**
- No sense of it is tagged as a slur, ethnic or offensive, or is in a hateful topic. That takes out words like `red` and `banana` too.
- It is not mainly vulgar, derogatory, or about sex, religion, disease, crime, drugs or death.
- It is not a demonym or nationality, and does not contain `pedo` or `paedo`.
- It is not in `leave-out.txt`. That has words for groups of people, which are harmless alone but not after every adjective.

**In use today**
- It is seen at least about 3 times in 100 million words (Zipf 1.5), and more often when little else shows it is well known.
- It has a sense that is not obsolete, dated, rare or regional.
- It is mainly an adjective, or mainly a noun. `Perhaps` is a noun in Wiktionary, but not here.
- Technical terms have to be more common than other words.
- Of two spellings that sound the same, like `colour` and `color`, one is used.

**Easy to say**
- It has 3 to 12 letters and at most 3 syllables, counted from its pronunciation when Wiktionary has one.
- It has no awkward start, end or pile of consonants, like `pt-`, `-sts` or `-cts`.

A plural, comparative or superlative is kept only when its base word is.

The dump is attached to a release of [WiktionaryDump](https://github.com/CRYPTOSOMA/WiktionaryDump).
The script reads both files from the repo root, downloads them when they are not there, and checks their SHA-256.

## Run

```sh
bun list-builder/build.mjs     # the lists, in about a minute
cd pkg/npm
bun install
bun run test                   # writes lists.js, then runs the tests
```

## License

[CC0 1.0](../LICENSE): public domain, the same terms as SpeckHashX.

The word lists are not: `list-builder/adjectives.txt`, `list-builder/nouns.txt` and the lists in the npm package come from
[Wiktionary](https://en.wiktionary.org/), by its contributors, chosen with [wordfreq](https://github.com/rspeer/wordfreq) by Robyn Speer,
and stay under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The details are in [THIRD_PARTY_NOTICES](../THIRD_PARTY_NOTICES).
