// How far the window must scroll down so the newest chat bubble clears the sticky answer panel.
// bubbleBottom and panelTop are viewport coordinates (getBoundingClientRect). Returns 0 when the
// bubble already sits above the panel with at least `gap` px to spare.
export function scrollNeeded(bubbleBottom: number, panelTop: number, gap = 8): number {
  const need = bubbleBottom + gap - panelTop;
  return need > 0 ? need : 0;
}
