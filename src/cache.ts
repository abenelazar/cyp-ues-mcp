type Entry = { expires: number; value: unknown };

const store = new Map<string, Entry>();

export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && hit.expires > Date.now()) return hit.value as T;
  const value = await load();
  store.set(key, { expires: Date.now() + ttlMs, value });
  return value;
}

export function clearCache(): void {
  store.clear();
}
