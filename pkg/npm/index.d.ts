/**
 * Hashes `message` to an AdjectiveNoun name, such as `StormyExcursions`.
 * A string is hashed as UTF-8; a buffer, typed array or DataView as its bytes.
 * Every name is equally likely.
 */
export function adjectiveNoun(message: string | ArrayBuffer | ArrayBufferView): string
