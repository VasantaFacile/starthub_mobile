/**
 * Marks work that legitimately sends the app to the background (share sheet,
 * system prompt) so that it does not lock straight away.
 */
let active = 0;
export const isExternalFlowActive = () => active > 0;

export async function runExternalFlow<T>(task: () => Promise<T>): Promise<T> {
  active++;
  try {
    return await task();
  } finally {
    // The "app is active again" event can arrive slightly after the promise resolves.
    setTimeout(() => active--, 1000);
  }
}
