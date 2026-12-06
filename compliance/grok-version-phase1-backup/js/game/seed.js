/** seed.js — where the random seed comes from. ?seed=123 in the page address gives repeatable games. */
export function urlSeed() {
  const v = new URLSearchParams(location.search).get('seed');
  return v !== null && v !== '' && !Number.isNaN(Number(v)) ? Number(v) | 0 : null;
}
/** Seed for a new play: the URL seed if present, else a fresh random one. */
export const newSeed = () => urlSeed() ?? ((Math.random() * 2 ** 31) | 0);
