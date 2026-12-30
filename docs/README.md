# AdjectiveNoun

**npm: [npmjs.com/package/adjectivenoun](https://www.npmjs.com/package/adjectivenoun)**

**Try it: [adjectivenoun.pages.dev](https://adjectivenoun.pages.dev)**

Names like `SneakyMeadowlark`, `GlacialLake`, `EternalVessel`, `PlaidBanshee` and `ObedientEmber`.

```sh
npm i adjectivenoun@beta
```

> **Beta.** The names an input gives can still change.

## Random name

```js
import { imfeelinglucky } from 'adjectivenoun'

imfeelinglucky()          // 'GlitchedWallaby'
imfeelinglucky()          // 'WobblyDoppelganger'
```

## Hash

Give it anything and get a name. The same input always gives the same name.

```js
import { adjectiveNoun } from 'adjectivenoun'

adjectiveNoun('hello')    // 'SpellboundStowaway'
adjectiveNoun('abc')      // 'PeppyShipwreck'
```

There are 2,019 adjectives and 2,546 nouns, so 5,140,374 names, and every one is equally likely.
Use a name as a label, not an ID: once you have named about 2,700 things, two sharing a name is as likely as not.

## Change the words

The word lists are generated from a dictionary by rules you can edit: [how it works](../list-builder/README.md).

```sh
bun list-builder/build.mjs     # makes the lists
cd pkg/npm && bun install && bun run test
```

## License

The code is [CC0](../LICENSE), built on [SpeckHashX](https://github.com/CRYPTOSOMA/SpeckHashX).
The word lists come from [Wiktionary](https://en.wiktionary.org/) and stay under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): see [THIRD_PARTY_NOTICES](../THIRD_PARTY_NOTICES).
