// Each pack is keyed by the exact spelling on the board, not the folded
// sequence of tiles. An inflection can share a gloss with its base word.
export type Sense = [part: string, gloss: string, lemma?: string];
type Pack = Record<string, Sense[]>;

// Bump when regenerating the packs. Keep these separate from the word list
// cache so even a first visit, before the worker takes control, works offline.
const VERSION = '2026-10-01.1';
const packs = new Map<string, Promise<Pack>>();

async function readPack(id: string): Promise<Pack> {
  const url = `${import.meta.env.BASE_URL}dictionaries/definitions/${id}.json.gz?v=${VERSION}`;
  let cache: Cache | undefined;
  try {
    cache = await caches.open('wordsalad-definitions');
  } catch {
    // Storage may be disabled. The in-memory copy still works.
  }
  const cached = await cache?.match(url).catch(() => undefined);
  const response = cached ?? (await fetch(url, { priority: 'low' }));
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const bytes = await response.blob();
  // Some servers send Content-Encoding: gzip and the browser already
  // unpacked it. Static file hosts often serve the gzip bytes directly.
  const header = new Uint8Array(await bytes.slice(0, 2).arrayBuffer());
  const body =
    header[0] === 31 && header[1] === 139
      ? bytes.stream().pipeThrough(new DecompressionStream('gzip'))
      : bytes.stream();
  const data = (await new Response(body).json()) as Pack;
  if (cache && !cached) {
    // Don't make the first lookup wait on a disk write, or fail on quota.
    void cache
      .put(url, new Response(bytes))
      .then(async () => {
        for (const key of await cache.keys()) {
          const previous = new URL(key.url);
          if (
            previous.pathname === url.split('?')[0] &&
            previous.search !== `?v=${VERSION}`
          ) {
            await cache.delete(key);
          }
        }
      })
      .catch(() => undefined);
  }
  return data;
}

// The idle download and an early tap share one request. A failed download
// mustn't prevent another lookup once the player is back online.
export function loadDefinitions(id: string): Promise<Pack> {
  const pending = packs.get(id);
  if (pending) {
    return pending;
  }
  const pack = readPack(id).catch((error: unknown) => {
    packs.delete(id);
    throw error;
  });
  packs.set(id, pack);
  return pack;
}
