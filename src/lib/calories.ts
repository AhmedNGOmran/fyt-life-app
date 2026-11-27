// Calorie maths — identical to the shareable web page's kcalFor logic.
// kcal = MET × 3.5 × body kg ÷ 200 × active minutes.
// Active minutes come from the plan's dose (sets × reps × tempo seconds,
// or the stated duration). A logged weight scales the estimate by the
// extra load: × (body kg + load kg) ÷ body kg.
import type { Exercise } from '../data/exercises';

export function parseLoad(raw: string): number | null {
  const m = String(raw).match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  const v = parseFloat(m[0]);
  return isFinite(v) && v > 0 ? v : null;
}

export function kcalFor(
  ex: Exercise,
  setsDone: number,
  bodyKg: number,
  loadRaw: string,
): number {
  if (ex.met <= 0 || ex.sets === 0 || setsDone <= 0) return 0;
  const bw = bodyKg > 0 ? bodyKg : 84;
  const activeMin = (ex.activeSeconds / ex.sets) * setsDone / 60;
  const load = parseLoad(loadRaw);
  const factor = load ? (bw + load) / bw : 1;
  return Math.round((ex.met * 3.5 * bw) / 200 * activeMin * factor);
}

export function kcalFull(ex: Exercise, bodyKg: number, loadRaw: string): number {
  return kcalFor(ex, ex.sets, bodyKg, loadRaw);
}
