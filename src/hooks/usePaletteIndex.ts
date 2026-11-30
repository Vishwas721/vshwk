"use client";

import { useSyncExternalStore } from "react";
import { PALETTE_EVENT, currentPaletteIndex } from "@/lib/palettes";

const subscribe = (cb: () => void) => {
  window.addEventListener(PALETTE_EVENT, cb);
  return () => window.removeEventListener(PALETTE_EVENT, cb);
};

/** Index of the palette applied on <html>; 0 (the original look) on the server */
export function usePaletteIndex() {
  return useSyncExternalStore(subscribe, currentPaletteIndex, () => 0);
}
