/** Detect Apple Safari (iOS or macOS). Other browsers / in-app WebViews return false. */
export function isSafariBrowser(ua = typeof navigator !== "undefined" ? navigator.userAgent : ""): boolean {
  if (!ua) return false;

  // Never treat third-party / in-app browsers as Safari
  if (
    /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser|Chrome|Chromium|Edg|OPR|Firefox|Android|SamsungBrowser|FBAN|FBAV|Instagram|Line\/|MicroMessenger|BytedanceWebview|TikTok|Twitter|GSA\//i.test(
      ua,
    )
  ) {
    // Chrome UA also contains "Safari" — blocked above.
    return false;
  }

  const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);
  const isMac = /Macintosh|Mac OS X/i.test(ua);

  if (isAppleMobile) {
    return /AppleWebKit/i.test(ua) && /Safari/i.test(ua);
  }

  if (isMac) {
    return /AppleWebKit/i.test(ua) && /Safari/i.test(ua) && /Version\//i.test(ua);
  }

  return /AppleWebKit/i.test(ua) && /Safari/i.test(ua) && /Version\//i.test(ua);
}

/** True on iPhone / iPad (incl. iPadOS desktop UA). */
export function isAppleTouchDevice(
  ua = typeof navigator !== "undefined" ? navigator.userAgent : "",
): boolean {
  if (!ua) return false;
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  // iPadOS 13+ may report as Macintosh
  if (
    typeof navigator !== "undefined" &&
    /Macintosh/i.test(ua) &&
    Number(navigator.maxTouchPoints || 0) > 1
  ) {
    return true;
  }
  return false;
}

/** Build Apple Safari URL schemes for http + https. */
export function safariOpenSchemes(href?: string): string[] {
  const raw = href || (typeof window !== "undefined" ? window.location.href : "");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return [];
  }

  const path = `${url.host}${url.pathname}${url.search}${url.hash}`;
  const schemes: string[] = [];

  if (url.protocol === "https:" || url.protocol === "http:") {
    schemes.push(`x-safari-https://${path}`);
    schemes.push(`x-safari-http://${path}`);
  }

  schemes.push(`safari-${url.protocol}//${path}`);
  return schemes;
}

/** Preferred deep-link for the Open-in-Safari CTA (https first). */
export function safariPrimaryHref(href?: string): string {
  return safariOpenSchemes(href)[0] || (href || "");
}

/**
 * Hand the current page to Safari (iOS / iPadOS only).
 * Never assign x-safari-* on desktop — that navigates to a broken URL.
 */
export function tryOpenInSafari(href?: string): void {
  if (typeof window === "undefined") return;

  // Desktop / Android: leave the gate modal; do not navigate away.
  if (!isAppleTouchDevice()) return;

  const schemes = safariOpenSchemes(href);
  const target = href || window.location.href;

  for (const scheme of schemes) {
    try {
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      iframe.src = scheme;
      document.body.appendChild(iframe);
      window.setTimeout(() => {
        try {
          document.body.removeChild(iframe);
        } catch {
          /* ignore */
        }
      }, 1500);
    } catch {
      /* ignore */
    }
  }

  if (schemes[0]) {
    try {
      window.location.href = schemes[0];
      return;
    } catch {
      /* fall through */
    }
  }

  try {
    window.open(target, "_blank", "noopener,noreferrer");
  } catch {
    /* ignore */
  }
}
