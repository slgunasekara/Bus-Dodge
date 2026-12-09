let counter = 0

export const randomBytes = (n: number): Uint8Array => {
    const out = new Uint8Array(n)
    const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto
    if (c?.getRandomValues) {
        c.getRandomValues(out);
        return out
    }
    for (let i = 0; i < n; i++) {
        counter = (counter + 1) % 65536
        const mix = Math.floor(Math.random() * 4294967296) ^ (Date.now() & 0xffff) ^ (counter * 40503) ^ Math.floor((globalThis.performance?.now?.() ?? 0) * 1000)
        out[i] = (mix ^ (mix >>> 8) ^ (mix >>> 16)) & 255
    }
    return out
}
