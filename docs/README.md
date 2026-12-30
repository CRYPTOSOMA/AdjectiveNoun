# AdjectiveNoun

**npm: [npmjs.com/package/adjectivenoun](https://www.npmjs.com/package/adjectivenoun)**

Names like `SneakyMeadowlark`, `GlacialLake`, `EternalVessel`, `PlaidBanshee` and `ObedientEmber`.
Every word is picked by hand: easy to say, easy to picture, no plurals, no slurs.

```sh
npm i adjectivenoun@beta
```

> **Beta.** The names an input gives can still change.

## Random name

```js
import { imfeelinglucky } from 'adjectivenoun'

imfeelinglucky()          // 'ShrewdOak'
imfeelinglucky()          // 'InvisibleOval'
```

## Hash

Give it anything and get a name. The same input always gives the same name.

```js
import { adjectiveNoun } from 'adjectivenoun'

adjectiveNoun('hello')    // 'PneumaticPumpkin'
adjectiveNoun('abc')      // 'QuantumCliff'
```

There are 2,569 adjectives and 3,361 nouns, so 8,634,409 names, and every one is equally likely.
Use a name as a label, not an ID: once you have named about 3,500 things, two sharing a name is as likely as not.

## Change the words

Edit [`adjectives.txt`](../list-builder/adjectives.txt) or [`nouns.txt`](../list-builder/nouns.txt), then:

```sh
bun list-builder/check.mjs     # finds slurs, plurals and hard words
cd pkg/npm && bun install && bun run test
```

## License

The code is [CC0](../LICENSE), built on [SpeckHashX](https://github.com/CRYPTOSOMA/SpeckHashX).
The word lists come from [Wiktionary](https://en.wiktionary.org/) and stay under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): see [THIRD_PARTY_NOTICES](../THIRD_PARTY_NOTICES).
