// Captions, burned in: one quiet line that says what the voice says. A phrase is there at once; each word brightens as it is spoken.
// The ink follows the ground and only changes on a cut: pale over night and footage, dark over paper and wood. Booth voices are quoted, in the yellow of the notes.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import caps from './caps.json';
import live from '../../../script/live.json';
import { CUT } from './cuts';
import { DAY } from './gl/daytimes';
import { face, useT } from './night';
import { cl, io, lin, st } from './time';

type Cue = { a: number; b: number; l: [string, number][][] };
type Line = { a: number; b: number; w: [string, number][]; quote: boolean };
/** phrases the picture already writes out in full */
const DRAWN = [/^apakah Ranu Kumbolo/, /^menjadi tujuan astrowisata/, /^dan sampai kapan/];
const LINES: Line[] = [...Object.entries(caps as unknown as Record<string, Cue[]>), ...Object.entries(live as unknown as Record<string, (Cue & { drawn?: boolean })[]>)].flatMap(([id, q]) => q.flatMap((c) => {
  const w = c.l.flat(); const s = w.map((x) => x[0]).join(' ');
  if (DRAWN.some((r) => r.test(s)) || (c as { drawn?: boolean }).drawn) return [];
  const t0 = st(id); return [{ a: t0 + c.a, b: t0 + c.b, w: w.map(([x, t]) => [x, t0 + t] as [string, number]), quote: id in live }];
})).filter((c) => Number.isFinite(c.a)).sort((p, q) => p.a - q.a);

export type Ground = 'night' | 'photo' | 'wood';
/** what the words lie on */
const ground = (t: number): Ground => {
  if (t < DAY.table) return 'night';
  if (t < DAY.open + 0.55) return 'wood';
  if (t < DAY.deal - 0.55) return 'night';
  if (t < DAY.show) return 'wood';
  if (t >= CUT.langit || t >= CUT.naik) return 'night';
  if ((t >= CUT.game && t < CUT.tiga) || (t >= CUT.cetak && t < CUT.tunjuk) || (t >= CUT.notes && t < CUT.makro)) return 'wood';
  return 'photo';
};
const LOOK: Record<Ground, { color: string; quote: string; shadow: string; rest: number }> = {
  night: { color: '#f7fbf7', quote: '#f7e896', shadow: '0 0 3px rgba(4,11,16,.55), 0 1px 10px rgba(4,11,16,.55)', rest: 0.6 },
  photo: { color: '#f9fcf9', quote: '#f9ea9c', shadow: '0 0 2px rgba(4,11,16,.85), 0 1px 5px rgba(4,11,16,.6), 0 2px 18px rgba(4,11,16,.45)', rest: 0.66 },
  wood: { color: '#12262f', quote: '#12262f', shadow: 'none', rest: 0.52 },
};
/** off in the film: the owner wants no text under the picture; the same lines ship as an .srt (tools/caps.py) */
const ON = process.env.REMOTION_CAPTIONS === '1';

export const Captions: React.FC = () => {
  const t = useT();
  if (!ON) return null;
  const g = ground(t);
  const c = LOOK[g];
  // over footage a low, soft fall of light under the line; it stays while people talk
  const near = Math.min(...LINES.map((q) => (t < q.a ? q.a - t : t > q.b ? t - q.b : 0)));
  const veil = g === 'photo' ? 1 - io(lin(near, 0.25, 0.9)) : 0;
  return (
    <AbsoluteFill>
      {veil > 0.004 ? <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, opacity: veil, background: 'linear-gradient(rgba(4,11,16,0), rgba(4,11,16,.05) 22%, rgba(4,11,16,.20) 48%, rgba(4,11,16,.42) 74%, rgba(4,11,16,.56))' }} /> : null}
      {LINES.map((q, i) => {
        if (t < q.a || t >= q.b) return null;
        const k = cl((t - q.a) / 0.066);
        const o = 1 - io(lin(t, q.b - 0.16, q.b));
        const next = LINES[i + 1] && LINES[i + 1].a - q.b < 0.05;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 948, display: 'flex', justifyContent: 'center', ...face(42, 500, -0.004), lineHeight: '56px', color: q.quote ? c.quote : c.color, textShadow: c.shadow, opacity: next ? k : k * o }}>
            <div style={{ whiteSpace: 'pre' }}>{q.w.map(([x, a], j) => <span key={j} style={{ opacity: q.quote ? 1 : c.rest + (1 - c.rest) * io(lin(t, a - 0.05, a + 0.13)) }}>{x}{j < q.w.length - 1 ? ' ' : ''}</span>)}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
