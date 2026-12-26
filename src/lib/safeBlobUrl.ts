// V90 Safe Blob URL Registry — prevents mobile RAM crashes by automatically revoking
// previously created preview/export Blob URLs per named slot.

const activeSlotUrls = new Map<string, string>();

export function replaceTrackedBlobUrl(slotKey: string, blob: Blob): string {
  const prev = activeSlotUrls.get(slotKey);
  if (prev) {
    try {
      URL.revokeObjectURL(prev);
    } catch {
      // ignore
    }
  }
  const next = URL.createObjectURL(blob);
  activeSlotUrls.set(slotKey, next);
  return next;
}

export function revokeTrackedSlot(slotKey: string): void {
  const prev = activeSlotUrls.get(slotKey);
  if (prev) {
    try {
      URL.revokeObjectURL(prev);
    } catch {
      // ignore
    }
    activeSlotUrls.delete(slotKey);
  }
}
