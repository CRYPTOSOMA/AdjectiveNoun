/** Gives a random name, such as `GlitchedWallaby`. */
export function imfeelinglucky(): string
/**
 * Hashes `message` to a name. The same message always gives the same name.
 * A string is hashed as UTF-8; a buffer, typed array or DataView as its bytes.
 * Every name is equally likely.
 */
export function adjectiveNoun(message: string | ArrayBuffer | ArrayBufferView): string
