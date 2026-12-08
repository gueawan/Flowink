export const MAX_HISTORY_SIZE = 50;

export interface HistoryStack<T> {
  past: T[];
  present: T;
  future: T[];
}

export function createHistory<T>(initial: T): HistoryStack<T> {
  return {
    past: [],
    present: initial,
    future: [],
  };
}

export function pushHistory<T>(
  stack: HistoryStack<T>,
  nextPresent: T,
  maxSize = MAX_HISTORY_SIZE
): HistoryStack<T> {
  // Skip identical snapshots
  if (JSON.stringify(stack.present) === JSON.stringify(nextPresent)) {
    return stack;
  }
  const nextPast = [...stack.past, stack.present];
  if (nextPast.length > maxSize) {
    nextPast.splice(0, nextPast.length - maxSize);
  }
  return {
    past: nextPast,
    present: nextPresent,
    future: [],
  };
}

/**
 * Replaces present in place (useful during continuous drag/resize before committing final snapshot)
 */
export function replacePresent<T>(
  stack: HistoryStack<T>,
  nextPresent: T
): HistoryStack<T> {
  return {
    ...stack,
    present: nextPresent,
  };
}

export function undoHistory<T>(stack: HistoryStack<T>): HistoryStack<T> {
  if (stack.past.length === 0) return stack;
  const previous = stack.past[stack.past.length - 1];
  const nextPast = stack.past.slice(0, -1);
  return {
    past: nextPast,
    present: previous,
    future: [stack.present, ...stack.future],
  };
}

export function redoHistory<T>(stack: HistoryStack<T>): HistoryStack<T> {
  if (stack.future.length === 0) return stack;
  const next = stack.future[0];
  const nextFuture = stack.future.slice(1);
  return {
    past: [...stack.past, stack.present],
    present: next,
    future: nextFuture,
  };
}

export function canUndo<T>(stack: HistoryStack<T>): boolean {
  return stack.past.length > 0;
}

export function canRedo<T>(stack: HistoryStack<T>): boolean {
  return stack.future.length > 0;
}
