// Wamda 4.0 Hyper-Scale — Phase 8: Lightweight Undo Action Queue

export interface UndoEntry40 {
  id: string;
  label: string;
  undo: () => void;
  timestamp: number;
}

const MAX_UNDO = 12;
const stack: UndoEntry40[] = [];

export function pushUndo40(label: string, undo: () => void): UndoEntry40 {
  const entry: UndoEntry40 = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label,
    undo,
    timestamp: Date.now(),
  };
  stack.push(entry);
  if (stack.length > MAX_UNDO) stack.shift();
  return entry;
}

export function popUndo40(): UndoEntry40 | null {
  return stack.pop() || null;
}

export function peekUndoCount40(): number {
  return stack.length;
}
