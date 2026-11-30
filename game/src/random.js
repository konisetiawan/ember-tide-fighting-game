export function mulberry32(seed) {
  let state = seed >>> 0;
  return function random() {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededFromLocation(search = globalThis.location?.search ?? '') {
  const raw = new URLSearchParams(search).get('seed');
  if (raw === null || raw === '') return (Date.now() ^ 0xA53C9E21) >>> 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed >>> 0 : 0xC0FFEE;
}
