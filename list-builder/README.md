# How the lists are made

`adjectives.txt` and `nouns.txt` are generated. To change them, edit the rules or the word files below and run:

```sh
bun list-builder/build.mjs
```

It takes about a minute, prints what each step did and some random names, and gives the same lists every time.
`git diff` then shows which words came and went.

## The steps

| | Step | Where to edit it |
|---|---|---|
| 1 | Read every English word in [the Wiktionary dump](https://github.com/CRYPTOSOMA/WiktionaryDump) | |
| 2 | Keep the words that fit the **style** | [`style.mjs`](style.mjs) |
| 3 | Keep the words that are **safe**, **in use today** and **easy to say** | the top half of [`build.mjs`](build.mjs) and `judge()` |
| 4 | Take out words that got through but don't fit | [`remove-adjectives.txt`](remove-adjectives.txt), [`remove-nouns.txt`](remove-nouns.txt) |
| 5 | Put in good words the rules miss | [`add-adjectives.txt`](add-adjectives.txt), [`add-nouns.txt`](add-nouns.txt) |
| 6 | Check every word, and write the lists only if all pass | `checks` in [`build.mjs`](build.mjs) |

| | From the rules | Taken out | Put in | In the list |
|---|---|---|---|---|
| Adjectives | 2,069 | 364 | 314 | 2,019 |
| Nouns | 2,575 | 607 | 578 | 2,546 |

## The rules

**Style.** [WordNet](https://wordnet.princeton.edu/) sorts nouns into kinds, like `animal`, `tower` and `storm`, and puts adjectives with similar ones,
like `glossy` with `bright`. `style.mjs` lists the kinds and groups to use. They were found by scoring all of WordNet:
in each one, at least half of the words made good names. Colours, materials and words about nature count as adjectives too.

**Safe.** No sense is tagged as a slur, ethnic or offensive. It is not mainly vulgar, or about sex, religion, disease, crime, drugs or death.
It is not a nationality, and does not contain `pedo` or `paedo`.

**In use today.** [wordfreq](https://github.com/rspeer/wordfreq) has it at least about 3 times in 100 million words,
and Wiktionary has a sense that is not obsolete, dated, rare or regional.

**Easy to say.** 3 to 12 letters, no awkward pile of consonants, at most 3 syllables for a noun and 4 for an adjective.

**No plurals.** A noun never ends in s. Words like `bolder` and `boldest` are left out too.

## Improving it

- A whole kind of word is missing or unwanted: add or remove its group in `style.mjs`.
- One word is wrong: put it in a `remove` file. One word is missing: put it in an `add` file.
- The build says when a word in those files is no longer needed. The shorter they are, the better the rules.
- The `remove` and `add` files are judgement calls, not rules. The checks in step 6 apply to added words too.

A name depends on every word's line number, so any change to a list changes the names. Release it as a new version.

## The sources

`build.mjs` downloads these to the repo root when they are not there, and checks their SHA-256, so the result never drifts.

| Source | Version | For |
|---|---|---|
| Wiktionary dump | 2026-10-30 | the words, their meanings, tags and pronunciation |
| wordfreq | commit `ec48c0a` | how common a word is |
| WordNet | `wordnet-db` 3.1.14 | what kind of word it is |
