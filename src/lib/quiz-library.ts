import type { QuizQuestionData } from '@/contexts/settings-context';

export type LibraryEntryType = 'quiz' | 'riddle' | 'mimando';

export interface LibraryEntry {
  id: string;
  title: string;
  type: LibraryEntryType;
  file: string;
}

export interface RiddleStageData {
  riddle: string;
  keyword: string;
}

/** Voce per Indovina mimando: titolo di film, canzone o frase da mimare. */
export interface MimandoItem {
  text: string;
}

export async function fetchLibrary(): Promise<LibraryEntry[]> {
  try {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
    const res = await fetch(`${basePath}/quiz-content/index.json`, { cache: 'force-cache' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as LibraryEntry[]) : [];
  } catch {
    return [];
  }
}

export async function loadLibraryEntry(entry: LibraryEntry): Promise<unknown> {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  const res = await fetch(`${basePath}/quiz-content/${entry.file}`);
  if (!res.ok) {
    throw new Error(`Impossibile caricare ${entry.file}`);
  }
  return res.json();
}

export function parseQuizQuestions(data: unknown): QuizQuestionData[] | null {
  if (!Array.isArray(data) || data.length === 0) return null;

  const out: QuizQuestionData[] = [];
  for (const item of data) {
    if (!item || typeof item !== 'object') return null;
    const { text, options, correctAnswerIndex } = item as Record<string, unknown>;
    if (typeof text !== 'string' || !text.trim()) return null;
    if (!Array.isArray(options) || options.length < 2) return null;
    if (
      typeof correctAnswerIndex !== 'number' ||
      !Number.isInteger(correctAnswerIndex) ||
      correctAnswerIndex < 0 ||
      correctAnswerIndex >= options.length
    ) {
      return null;
    }
    out.push({
      text: text.trim(),
      options: options.map((o) => String(o)),
      correctAnswerIndex,
    });
  }
  return out.length > 0 ? out : null;
}

export function parseRiddleStages(data: unknown): RiddleStageData[] | null {
  if (!Array.isArray(data) || data.length === 0) return null;

  const out: RiddleStageData[] = [];
  for (const item of data) {
    if (!item || typeof item !== 'object') return null;
    const { riddle, keyword } = item as Record<string, unknown>;
    if (typeof riddle !== 'string' || !riddle.trim()) return null;
    if (typeof keyword !== 'string' || !keyword.trim()) return null;
    out.push({ riddle: riddle.trim(), keyword: keyword.trim() });
  }
  return out.length > 0 ? out : null;
}

/**
 * Formato libreria mimando: array di stringhe oppure array di { text }.
 * Restituisce null se il dato non ha questo formato.
 */
export function parseMimandoItems(data: unknown): MimandoItem[] | null {
  if (!Array.isArray(data) || data.length === 0) return null;

  const out: MimandoItem[] = [];
  for (const item of data) {
    if (typeof item === 'string') {
      if (item.trim()) out.push({ text: item.trim() });
      continue;
    }
    if (!item || typeof item !== 'object') return null;
    const { text, phrase, title } = item as Record<string, unknown>;
    const value = typeof text === 'string' ? text : typeof phrase === 'string' ? phrase : typeof title === 'string' ? title : '';
    if (!value.trim()) return null;
    out.push({ text: value.trim() });
  }
  return out.length > 0 ? out : null;
}
