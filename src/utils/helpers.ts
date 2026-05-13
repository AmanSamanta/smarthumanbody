// ─────────────────────────────────────────────────────────────
//  General Helper Utilities
// ─────────────────────────────────────────────────────────────

/** Generate a simple unique ID */
export const generateId = (): string =>
  `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

/** Format an ISO date string to a readable date */
export const formatDate = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/** Format an ISO date string to a readable time */
export const formatTime = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/** Format as "Jan 15, 9:30 AM" */
export const formatDateTime = (isoString: string): string =>
  `${formatDate(isoString)}, ${formatTime(isoString)}`;

/** Clamp a number between min and max */
export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/** Debounce a function */
export const debounce = <T extends (...args: unknown[]) => void>(
  fn: T,
  delayMs: number,
): ((...args: Parameters<T>) => void) => {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delayMs);
  };
};

/** Sleep for a given number of milliseconds */
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Get short day label from ISO date (e.g. "Mon") */
export const getDayLabel = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};
