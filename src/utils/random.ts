export const rand = (min: number, max: number): number => min + Math.random() * (max - min);
export const randInt = (min: number, max: number): number => Math.floor(rand(min, max + 1));
export const sleep = (ms: number): Promise<void> => new Promise((r) => window.setTimeout(r, ms));
