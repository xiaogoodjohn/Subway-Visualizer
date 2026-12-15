import { sanitizeAssetUrl } from './safeUrl';

export function lineLogoUrl(
  lineLogoUrl?: string | null,
  cityLogoUrl?: string | null,
): string | null {
  return sanitizeAssetUrl(lineLogoUrl) ?? sanitizeAssetUrl(cityLogoUrl);
}