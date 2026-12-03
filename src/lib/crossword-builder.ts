/**
 * Genera automaticamente uno schema di parole crociate con intersezioni,
 * a partire da una lista di coppie indizio/risposta inserite dall'istruttore.
 *
 * Garantisce che OGNI parola nello schema finale sia collegata (in senso
 * orizzontale o verticale) ad almeno un'altra: nessuna parola isolata,
 * come in un vero cruciverba. Se una parola non riesce a trovare
 * un'intersezione valida nemmeno dopo più tentativi, viene esclusa dallo
 * schema piuttosto che piazzata scollegata (segnalata in `dropped`).
 *
 * Porting da engine/crossword_builder.py (progetto FreeTime).
 */

export type CrosswordDirection = 'across' | 'down';

const DIRECTIONS: Record<CrosswordDirection, [number, number]> = {
  across: [0, 1],
  down: [1, 0],
};

export interface RawCrosswordEntry {
  answer: string;
  clue: string;
}

export interface PlacedCrosswordEntry {
  answer: string;
  clue: string;
  direction: CrosswordDirection;
  row: number;
  col: number;
  number: number;
}

export interface CrosswordLayout {
  width: number;
  height: number;
  entries: PlacedCrosswordEntry[];
  dropped: string[];
}

function cleanAnswer(answer: string): string {
  return (answer ?? '').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '').toUpperCase();
}

const cellKey = (r: number, c: number) => `${r},${c}`;

export function buildCrosswordLayout(rawEntries: RawCrosswordEntry[]): CrosswordLayout | null {
  const words: RawCrosswordEntry[] = [];
  for (const e of rawEntries) {
    const ans = cleanAnswer(e.answer);
    const clue = (e.clue ?? '').trim();
    if (ans && clue && ans.length >= 2) words.push({ answer: ans, clue });
  }
  if (words.length < 2) return null;

  // Le parole più lunghe prima: danno più appigli per gli incroci.
  words.sort((a, b) => b.answer.length - a.answer.length);

  const grid = new Map<string, string>();
  const placed: PlacedCrosswordEntry[] = [];

  const fits = (word: string, direction: CrosswordDirection, row: number, col: number): number | null => {
    const [dr, dc] = DIRECTIONS[direction];
    let crosses = 0;
    for (let i = 0; i < word.length; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      const existing = grid.get(cellKey(r, c));
      if (existing !== undefined) {
        if (existing !== word[i]) return null;
        crosses++;
      } else {
        // Nessun contatto laterale con parole già piazzate.
        if (direction === 'across') {
          if (grid.has(cellKey(r - 1, c)) || grid.has(cellKey(r + 1, c))) return null;
        } else {
          if (grid.has(cellKey(r, c - 1)) || grid.has(cellKey(r, c + 1))) return null;
        }
      }
    }
    // Niente contatto alle estremità.
    if (grid.has(cellKey(row - dr, col - dc))) return null;
    if (grid.has(cellKey(row + dr * word.length, col + dc * word.length))) return null;
    return crosses;
  };

  const tryPlace = (word: RawCrosswordEntry): boolean => {
    let best: { crosses: number; direction: CrosswordDirection; row: number; col: number } | null = null;
    for (const p of placed) {
      const otherDir: CrosswordDirection = p.direction === 'across' ? 'down' : 'across';
      for (let i = 0; i < word.answer.length; i++) {
        const ch = word.answer[i];
        for (let j = 0; j < p.answer.length; j++) {
          if (ch !== p.answer[j]) continue;
          const [dr, dc] = DIRECTIONS[p.direction];
          const pr = p.row + dr * j;
          const pc = p.col + dc * j;
          const [ndr, ndc] = DIRECTIONS[otherDir];
          const row = pr - ndr * i;
          const col = pc - ndc * i;
          const crosses = fits(word.answer, otherDir, row, col);
          if (crosses !== null && (best === null || crosses > best.crosses)) {
            best = { crosses, direction: otherDir, row, col };
          }
        }
      }
    }
    if (!best) return false;
    const [dr, dc] = DIRECTIONS[best.direction];
    for (let i = 0; i < word.answer.length; i++) {
      grid.set(cellKey(best.row + dr * i, best.col + dc * i), word.answer[i]);
    }
    placed.push({
      answer: word.answer,
      clue: word.clue,
      direction: best.direction,
      row: best.row,
      col: best.col,
      number: 0,
    });
    return true;
  };

  // Prima parola: piazzata in orizzontale nell'angolo in alto a sinistra.
  const first = words[0];
  for (let i = 0; i < first.answer.length; i++) grid.set(cellKey(0, i), first.answer[i]);
  placed.push({ answer: first.answer, clue: first.clue, direction: 'across', row: 0, col: 0, number: 0 });

  // Riprova finché qualcosa viene piazzato (più passate = più incroci).
  let remaining = words.slice(1);
  let progress = true;
  while (remaining.length > 0 && progress) {
    progress = false;
    const stillRemaining: RawCrosswordEntry[] = [];
    for (const w of remaining) {
      if (tryPlace(w)) progress = true;
      else stillRemaining.push(w);
    }
    remaining = stillRemaining;
  }

  const dropped = remaining.map((w) => w.answer);
  if (placed.length < 2) return null;

  // Normalizza gli indici rendendo positivi tutte le coordinate.
  let minR = Infinity;
  let minC = Infinity;
  for (const k of grid.keys()) {
    const [r, c] = k.split(',').map(Number);
    if (r < minR) minR = r;
    if (c < minC) minC = c;
  }
  for (const p of placed) {
    p.row -= minR;
    p.col -= minC;
  }
  const normalized = new Map<string, string>();
  for (const [k, ch] of grid) {
    const [r, c] = k.split(',').map(Number);
    normalized.set(cellKey(r - minR, c - minC), ch);
  }

  let maxR = -Infinity;
  let maxC = -Infinity;
  for (const k of normalized.keys()) {
    const [r, c] = k.split(',').map(Number);
    if (r > maxR) maxR = r;
    if (c > maxC) maxC = c;
  }

  // Numerazione standard da 1 in alto-sinistra, in ordine di riga poi colonna.
  const starts = Array.from(
    new Set(placed.map((p) => cellKey(p.row, p.col)))
  ).map((k) => k.split(',').map(Number) as [number, number]);
  starts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const numberMap = new Map<string, number>();
  starts.forEach((rc, idx) => numberMap.set(cellKey(rc[0], rc[1]), idx + 1));
  for (const p of placed) p.number = numberMap.get(cellKey(p.row, p.col))!;

  return { width: maxC + 1, height: maxR + 1, entries: placed, dropped };
}
