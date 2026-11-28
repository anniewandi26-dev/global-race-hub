/** Detect Apple Safari (iOS or macOS). Other browsers / in-app WebViews return false. */
export function isSafariBrowser(ua = typeof navigator !== "undefined" ? navigator.userAgent : ""): boolean {
  if (!ua) return false;

  // Never treat third-party / in-app browsers as Safari
  if (
    /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser|Chrome|Chromium|Edg|OPR|Firefox|Android|SamsungBrowser|FBAN|FBAV|Instagram|Line\/|MicroMessenger|BytedanceWebview|TikTok|Twitter|GSA\//i.test(
      ua,
    )
  ) {
    // Exception: real desktop Safari includes "Safari" + "Version" and not Chrome
    // Chrome UA also contains Safari — blocked above by Chrome.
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

  // Desktop non-Mac: Safari is uncommon; still require Safari signature
  return /AppleWebKit/i.test(ua) && /Safari/i.test(ua) && /Version\//i.test(ua);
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

  // Fallback deep-link style used by some iOS helpers
  schemes.push(`safari-${url.protocol}//${path}`);

  return schemes;
}

/** Attempt to hand the current page to Safari (best-effort on iOS / macOS). */
export function tryOpenInSafari(href?: string): void {
  const schemes = safariOpenSchemes(href);
  const target = href || (typeof window !== "undefined" ? window.location.href : "");

  for (const scheme of schemes) {
    try {
      // Hidden iframe kick (works in some in-app browsers)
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

  // Primary navigation attempt
  if (schemes[0]) {
    try {
      window.location.href = schemes[0];
      return;
    } catch {
      /* fall through */
    }
  }

  // Last resort: open same URL (user may choose Safari from share sheet on iOS)
  try {
    window.open(target, "_blank", "noopener,noreferrer");
  } catch {
    /* ignore */
  }
}
