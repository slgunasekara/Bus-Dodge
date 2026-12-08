// Random bytes without any native module (expo-crypto 58 is broken on Android: its native module is missing).
// Browser: the real crypto.getRandomValues. Phone: Math.random mixed with the clock and a counter.
// Good enough for a guest game code (the account holds nothing but game scores); NOT for real passwords.
let counter = 0

export const randomBytes = (n: number): Uint8Array => {
  const out = new Uint8Array(n)
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto
  if (c?.getRandomValues) { c.getRandomValues(out); return out }
  for (let i = 0; i < n; i++) {
    counter = (counter + 1) % 65536
    const mix = Math.floor(Math.random() * 4294967296) ^ (Date.now() & 0xffff) ^ (counter * 40503) ^ Math.floor((globalThis.performance?.now?.() ?? 0) * 1000)
    out[i] = (mix ^ (mix >>> 8) ^ (mix >>> 16)) & 255
  }
  return out
}
