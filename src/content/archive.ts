// Inventory of file names observed in the private Drive, 2026-12-12.
// This is not a question bank, proof of readability, or permission to republish.
export type ArchiveSession = {
  id: string;
  year: number;
  term: 1 | 2;
  coverage: 'full-numbering' | 'partial';
  numbers: readonly number[];
};
const allNumbers = Array.from({ length: 80 }, (_, i) => i + 1);
const session = (year: number, term: 1 | 2, numbers: readonly number[]): ArchiveSession => ({
  id: `yokdil-fen-${year}-${term}`, year, term,
  coverage: numbers.length === 80 ? 'full-numbering' : 'partial', numbers
});
export const archiveSessions: readonly ArchiveSession[] = [
  session(2019, 2, allNumbers),
  session(2020, 1, allNumbers), session(2020, 2, allNumbers),
  session(2021, 1, allNumbers), session(2021, 2, allNumbers),
  session(2022, 1, [1,8,16,33,43,51,56,61]),
  session(2022, 2, [5,11,16,32,43,52,57,63]),
  session(2023, 1, [5,10,15,38,45,49,58,60]),
  session(2023, 2, [1,8,14,33,45,48,55,62]),
  session(2024, 1, [3,12,16,31,42,49,56,63]),
  session(2024, 2, [6,10,17,32,46,51,57,62]),
  session(2025, 1, [4,10,15,34,45,53,57,64]),
  session(2026, 1, [3,8,19,36,46,52,54,61]),
  session(2026, 2, [1,9,14,36,45,51,57,61])
];
export function validateArchive(sessions: readonly ArchiveSession[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const s of sessions) {
    if (!Number.isInteger(s.year) || s.year < 2019 || ![1,2].includes(s.term) ||
        s.id !== `yokdil-fen-${s.year}-${s.term}`) errors.push(`${s.id}: invalid identity`);
    if (ids.has(s.id)) errors.push(`${s.id}: duplicate session`);
    ids.add(s.id);
    if (new Set(s.numbers).size !== s.numbers.length ||
        s.numbers.some(n => !Number.isInteger(n) || n < 1 || n > 80)) errors.push(`${s.id}: invalid numbers`);
    if (s.numbers.length !== (s.coverage === 'full-numbering' ? 80 : 8) ||
        !['full-numbering','partial'].includes(s.coverage)) errors.push(`${s.id}: invalid coverage`);
  }
  return errors;
}
export function archiveSummary(sessions: readonly ArchiveSession[]) {
  return {
    sessions: sessions.length,
    images: sessions.reduce((n,s) => n+s.numbers.length,0),
    full: sessions.filter(s=>s.coverage==='full-numbering').length
  };
}
export function hasArchiveQuestion(sessionId: string, number: number): boolean {
  return archiveSessions.some(s => s.id === sessionId && s.numbers.includes(number));
}
