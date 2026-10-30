import ExpiringEntryMap from './ExpiringEntryMap.js';

describe('ExpiringEntryMap', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe.each([
    ['unbounded', undefined],
    ['LRU', 2],
  ])('sweep (%s)', (_name, numItemsLimit) => {
    function makeMap() {
      const evicted: string[] = [];
      const map = new ExpiringEntryMap<string, string>({
        numItemsLimit,
        onItemEviction: async (value) => {
          evicted.push(value);
        },
      });
      return { map, evicted };
    }

    it('evicts expired entries once and keeps live ones', () => {
      const { map, evicted } = makeMap();
      try {
        map.set('a', 'short', 1_000);
        map.set('b', 'long', 100_000);
        vi.advanceTimersByTime(6_000);

        expect(evicted).toEqual(['short']);
        expect(map.has('a')).toBe(false);
        expect(map.get('b')).toBe('long');
      } finally {
        map.close();
      }
    });

    it('does not evict a deleted entry again or delete its live replacement', () => {
      const { map, evicted } = makeMap();
      try {
        map.set('a', 'old', 1_000);
        vi.advanceTimersByTime(2_000);
        map.delete('a');
        map.set('a', 'new', 100_000);
        vi.advanceTimersByTime(4_000);

        expect(evicted).toEqual(['old']);
        expect(map.get('a')).toBe('new');
      } finally {
        map.close();
      }
    });

    it('sweeps a replacement once it expires', () => {
      const { map, evicted } = makeMap();
      try {
        map.set('a', 'old', 1_000);
        vi.advanceTimersByTime(2_000);
        map.delete('a');
        map.set('a', 'new', 3_000);
        vi.advanceTimersByTime(10_000);

        expect(evicted).toEqual(['old', 'new']);
        expect(map.has('a')).toBe(false);
      } finally {
        map.close();
      }
    });
  });
});
