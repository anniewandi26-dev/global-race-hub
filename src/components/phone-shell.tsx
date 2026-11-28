import type { CSSProperties, ReactNode } from "react";
import { DEVICE } from "@/lib/device";

/** Locks the whole site to the iPhone 17 Pro Max canvas (440 × 956) — Safari-first. */
export function PhoneShell({ children }: { children: ReactNode }) {
  const style = {
    ["--device-width"]: `${DEVICE.width}px`,
    ["--device-height"]: `${DEVICE.height}px`,
    ["--device-safe-top"]: `${DEVICE.safeTop}px`,
    ["--device-safe-bottom"]: `${DEVICE.safeBottom}px`,
  } as CSSProperties;

  return (
    <div className="phone-shell-outer">
      <div className="phone-shell relative" data-device={DEVICE.id} style={style}>
        {children}
      </div>
    </div>
  );
}
