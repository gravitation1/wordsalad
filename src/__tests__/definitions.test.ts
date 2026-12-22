// @vitest-environment node
import { readFileSync } from 'node:fs';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadDefinitions } from '../definitions';
import { DICTIONARIES } from '../game/dictionaries';

describe('offline definition packs', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('retries a failed download and shares the in-flight request', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(Response.json({ TEST: [['noun', 'Trial']] }));
    vi.stubGlobal('fetch', fetch);
    await expect(loadDefinitions('fixture')).rejects.toThrow('503');
    const second = loadDefinitions('fixture');
    expect(loadDefinitions('fixture')).toBe(second);
    await expect(second).resolves.toHaveProperty('TEST');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each(Object.keys(DICTIONARIES))(
    'ships a readable %s pack keyed to its own playing list',
    async (id) => {
      const words = new Set(
        readFileSync(`public/dictionaries/${id}.txt`, 'utf8')
          .trim()
          .split('\n'),
      );
      const data = readFileSync(
        `public/dictionaries/definitions/${id}.json.gz`,
      );
      const fetch = vi.fn().mockResolvedValue(new Response(data));
      vi.stubGlobal('fetch', fetch);
      const definitions = await loadDefinitions(id);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining(`/dictionaries/definitions/${id}.json.gz`),
        expect.anything(),
      );
      const keys = Object.keys(definitions);
      expect(keys.length).toBeGreaterThan(words.size * 0.75);
      expect(
        keys.every(
          (key) =>
            words.has(key) &&
            definitions[key].length > 0 &&
            definitions[key].every(([part, gloss]) => part && gloss),
        ),
      ).toBe(true);
    },
  );
});
