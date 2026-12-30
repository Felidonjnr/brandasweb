export const CAMPAIGN_BASE_PATH = '/new-year-2027';

/** Removes the campaign prefix while keeping legacy standalone routes working. */
export function stripCampaignBasePath(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === CAMPAIGN_BASE_PATH) return '/';
  if (normalized.startsWith(`${CAMPAIGN_BASE_PATH}/`)) {
    return normalized.slice(CAMPAIGN_BASE_PATH.length) || '/';
  }
  return normalized;
}

/** Builds a public path that stays under the BrandAs New Year subpage. */
export function campaignPath(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized === CAMPAIGN_BASE_PATH || normalized.startsWith(`${CAMPAIGN_BASE_PATH}/`)) {
    return normalized;
  }
  return `${CAMPAIGN_BASE_PATH}${normalized === '/' ? '/' : normalized}`;
}
