import type { RegionCode } from "@/lib/regions";
import type { MessageKey } from "@/i18n/messages/en";

export function regionTitleKey(code: RegionCode): MessageKey {
  return `region.${code}.title` as MessageKey;
}

export function regionHeadlineKey(code: RegionCode): MessageKey {
  return `region.${code}.headline` as MessageKey;
}

export function regionIntroKey(code: RegionCode): MessageKey {
  return `region.${code}.intro` as MessageKey;
}
