/**
 * Target device canvas: iPhone 17 Pro Max (logical CSS points).
 * Physical: 1320 × 2868 @3× · 6.9" · 460 ppi
 */
export const IPHONE_17_PRO_MAX = {
  id: "iphone-17-pro-max",
  label: "iPhone 17 Pro Max",
  width: 440,
  height: 956,
  safeTop: 62,
  safeBottom: 34,
  scale: 3,
  pixels: { width: 1320, height: 2868 },
} as const;

/** @deprecated alias — canvas is iPhone 17 Pro Max */
export const IPHONE_18_PRO_MAX = IPHONE_17_PRO_MAX;

export const DEVICE = IPHONE_17_PRO_MAX;
