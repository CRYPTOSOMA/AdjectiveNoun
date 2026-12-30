# AdjectiveNoun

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

Works in Node, Bun and browsers. Strings are hashed as UTF-8, and buffers and typed arrays as their bytes.

## License

The code is [CC0](https://github.com/CRYPTOSOMA/AdjectiveNoun/blob/main/LICENSE), built on [SpeckHashX](https://www.npmjs.com/package/speckhashx).
The word lists come from [Wiktionary](https://en.wiktionary.org/) and stay under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): see [THIRD_PARTY_NOTICES](https://github.com/CRYPTOSOMA/AdjectiveNoun/blob/main/THIRD_PARTY_NOTICES).
