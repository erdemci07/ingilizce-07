import { describe, it, expect } from 'vitest';
import { dateKey, emptyProgress, readProgress, toggle } from './progress';
describe('daily progress', () => {
 it('uses local day', () => expect(dateKey(new Date(2026,11,9,23,55))).toBe('2026-12-09'));
 it('resets older day', () => expect(readProgress('{"date":"2026-12-08","done":["words"]}', '2026-12-09')).toEqual(emptyProgress('2026-12-09')));
 it('ignores bad input', () => expect(readProgress('bad json','2026-12-09')).toEqual(emptyProgress('2026-12-09')));
 it('deduplicates allowed tasks', () => expect(readProgress('{"date":"2026-12-09","done":["words","words","bad"]}','2026-12-09').done).toEqual(['words']));
 it('toggles tasks', () => { const p=emptyProgress('2026-12-09'); expect(toggle(toggle(p,'words'),'words')).toEqual(p); });
});
