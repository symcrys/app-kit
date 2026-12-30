// The link back to the portal, symcrys.org: the sign of symcrys at the right end of the header, away from the icon of
// the app. In the HTML of each page, as the last element of the header:
//
//   <a class="portal-link" data-portal-link href="https://symcrys.org/"></a>
//
// The sign comes from css/base.css. In the app the link stands in the last column of its header, on notes, quiz and help
// after `.headtools`, as a child of `header.top`; there it moves into the line of the title on narrow screens.
//
// The portal opens in the language of the page. It does not work offline, so the link is hidden while the device says it
// is offline (a device in a network without internet does not say so).

import { LANG, t } from './language.ts';

import type { Language } from './language.ts';

export const PORTAL = 'https://symcrys.org/';

/** Address of the portal in a language. */
export const portalAddress = (lang: Language = LANG): string => `${PORTAL}?lang=${lang}`;

/** Call once per page: address, name and visibility of every [data-portal-link]. */
export function initPortalLink() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('a[data-portal-link]')];
  const name = t('Alle Apps und Lehrmaterialien auf symcrys.org', 'All apps and teaching material at symcrys.org');
  const show = () => { for (const a of links) a.hidden = navigator.onLine === false; };
  for (const a of links) {
    a.href = portalAddress();
    a.title = name;
    a.setAttribute('aria-label', name);
  }
  show();
  addEventListener('online', show);
  addEventListener('offline', show);
}
