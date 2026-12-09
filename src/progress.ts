export type Progress = { date: string; done: string[] };
export const TASK_IDS = ['words','review','grammar','questions','reading'] as const;
export const STORAGE_KEY = 'ingilizce07.daily.v1';
export function dateKey(date: Date): string {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
export function emptyProgress(date: string): Progress { return { date, done: [] }; }
export function readProgress(raw: string | null, today: string): Progress {
  if (!raw) return emptyProgress(today);
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !('date' in data) || data.date !== today || !('done' in data) || !Array.isArray(data.done)) return emptyProgress(today);
    return { date: today, done: [...new Set(data.done.filter((v): v is string => typeof v === 'string' && TASK_IDS.some(id => id === v)))] };
  } catch { return emptyProgress(today); }
}
export function toggle(progress: Progress, id: string): Progress {
  if (!TASK_IDS.some(valid => valid === id)) return progress;
  return {...progress, done: progress.done.includes(id) ? progress.done.filter(v => v !== id) : [...progress.done,id]};
}
