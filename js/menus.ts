// Menus of the app view (details.expand), “☰ Menu” of the header, the mode menu and the place of “Reset”, and a button
// that asks before it acts. The styles are css/menus.css and css/header.css.
//
// The markup the functions expect:
//
//   <header class="header">
//     …
//     <div class="modeSlot" id="mode-slot">
//       <details class="expand" id="m-mode" hidden><summary></summary><div class="menu card"></div></details>
//       <div class="tabs">…</div>                       the modes, as tabs
//     </div>
//     <button type="button" id="menu-button" aria-expanded="false">…</button>
//     <div class="headtools">…</div>
//   </header>
//   …
//   <span class="resetSlot" id="reset-slot"><button type="button" class="button" id="reset-all">…</button></span>
//
// A menu is <details class="expand"><summary>…</summary><div class="menu">…</div></details>. With the class “stays” it
// stays open when something else is tapped. A button with data-close="id" closes the menu with that id.

import { $, button, element, elements } from './page.ts';

const menus = () => elements('details.expand', HTMLDetailsElement);

/** Close all menus except those that contain `keep`; a menu with the class “stays” only with `alsoStaying`. */
export function closeMenus(keep: Node | null = null, alsoStaying = false) {
  for (const m of menus()) if (m.open && !(keep && m.contains(keep)) && (alsoStaying || !m.classList.contains('stays'))) m.open = false;
}

/**
 * The summaries of the sections in menus are headings only: not in the tab order, and nothing folds. Not for a phone, if
 * the app folds the sections there one by one.
 * @param selector all summaries that are headings; it replaces the default, so name the menus too when adding cards
 */
export function plainSectionHeads(selector = '.menu .sect > summary') {
  for (const s of document.querySelectorAll<HTMLElement>(selector)) {
    s.tabIndex = -1;
    s.addEventListener('click', (e) => e.preventDefault());
  }
}

export interface Menus {
  /**
   * For the Escape key: closes “☰ Menu”, or else the first open menu, and puts the focus on what opened it.
   * @returns whether there was something to close; if not, the key is free for the app
   */
  escape(): boolean;
}

/**
 * A tap outside closes the menus (pointerdown, so that dragging on a drawing closes them too); opening one closes the
 * others; “☰ Menu” shows the header and folds up as soon as one of its menus is opened. Call once.
 */
export function setUpMenus(): Menus {
  document.addEventListener('pointerdown', (e) => closeMenus(e.target as Node));
  for (const m of menus()) {
    m.addEventListener('toggle', () => { if (m.open && !m.classList.contains('stays')) closeMenus(m); });
  }
  for (const b of elements('[data-close]')) {
    b.addEventListener('click', () => {
      const m = element(`#${b.dataset.close}`, HTMLDetailsElement);
      m.open = false;
      m.querySelector('summary')?.focus();
    });
  }

  const header = element('.header', HTMLElement);
  const mainMenu = (on: boolean) => {
    header.classList.toggle('opened', on);
    button('menu-button').setAttribute('aria-expanded', String(on));
  };
  button('menu-button').addEventListener('click', () => {
    const on = !header.classList.contains('opened');
    if (on) closeMenus(null, true);
    mainMenu(on);
  });
  document.addEventListener('pointerdown', (e) => { if (!header.contains(e.target as Node)) mainMenu(false); });
  for (const m of header.querySelectorAll<HTMLDetailsElement>('details.expand')) {
    m.addEventListener('toggle', () => { if (m.open) mainMenu(false); });
  }

  return {
    escape() {
      if (header.classList.contains('opened')) { mainMenu(false); button('menu-button').focus(); return true; }
      const open = menus().find((m) => m.open);
      if (!open) return false;
      open.open = false;
      open.querySelector('summary')?.focus();
      return true;
    },
  };
}

/** Sheets that the app opens by itself: the page stays where it is, so that the header is seen on arrival. */
const unasked = new Set<Element>();
export function openUnasked(m: HTMLDetailsElement) {
  if (m.open) return; // no toggle event would follow
  unasked.add(m);
  m.open = true;
}

/**
 * Narrow windows and low ones, where a menu is a sheet over the page: when a sheet that acts on the drawing is opened,
 * the drawing moves up and stays in sight beside it. Not for a sheet opened by openUnasked. Call once, after setUpMenus.
 * @param sheets selector of those menus
 * @param drawing selector of what to show; the first match that has a box of its own is taken
 */
export function keepDrawingInSight(sheets: string, drawing = '.figs, .figs > .panel') {
  for (const m of elements(sheets, HTMLDetailsElement)) {
    m.addEventListener('toggle', () => {
      const asked = !unasked.delete(m);
      if (!asked || !m.open || !matchMedia('(max-width: 719px), (max-height: 500px)').matches) return;
      elements(drawing).find((e) => e.getClientRects().length)?.scrollIntoView({ block: 'start' });
    });
  }
}

/** A narrow window, and a phone however it is held: the modes are a menu. */
const narrow = () => matchMedia('(max-width: 719px)');
/** The windows in which the header has “☰ Menu” (css/header.css). */
const folded = () => matchMedia('(max-width: 999px), (max-height: 500px)');

export interface Placement {
  /** Further cases in which “Reset” lies in the header; asked again when the classes of <body> change. */
  resetInHeader?: () => boolean;
  /** Called after each placing, for further controls of the app that move with the modes. */
  placed?: (compact: boolean) => void;
}

/**
 * Where the modes and “Reset” lie: in a narrow window and on a phone the tabs are a menu (#m-mode) whose button shows the
 * chosen mode; “Reset” lies in “☰ Menu” wherever the header has one, else in #reset-slot. Call once.
 */
export function setUpPlacement({ resetInHeader = () => false, placed }: Placement = {}) {
  const small = narrow(), menuShown = folded();
  const compact = () => small.matches || document.documentElement.hasAttribute('data-phone');
  const slot = $('mode-slot');
  const menu = element('#m-mode', HTMLDetailsElement);
  const tabs = element('#mode-slot .tabs', HTMLElement);
  const summary = element('#m-mode > summary', HTMLElement);
  const reset = button('reset-all');
  const headtools = element('.headtools', HTMLElement);

  const placeReset = () => {
    const target = compact() || menuShown.matches || resetInHeader() ? headtools : $('reset-slot');
    if (reset.parentElement !== target) target.append(reset);
  };
  const show = () => { summary.textContent = tabs.querySelector('[aria-selected="true"]')?.textContent ?? ''; };
  const place = () => {
    if (compact()) element('#m-mode > .menu', HTMLElement).append(tabs);
    else slot.append(tabs);
    menu.hidden = !compact();
    menu.open = false;
    placeReset();
    placed?.(compact());
    show();
  };
  new MutationObserver(placeReset).observe(document.body, { attributeFilter: ['class'] });
  new MutationObserver(show).observe(tabs, { subtree: true, childList: true, attributeFilter: ['aria-selected'] });
  // a tap or Enter closes the menu; the arrow keys (a scripted click, modeTabs) leave it open and keep the focus
  tabs.addEventListener('click', (e) => {
    if (!e.isTrusted || !menu.open) return;
    const inside = menu.contains(document.activeElement);
    menu.open = false;
    if (inside) summary.focus();
  });
  small.addEventListener('change', place);
  menuShown.addEventListener('change', placeReset);
  place();
}

/**
 * A button that acts only on the second press: the first turns its label into the question.
 * @param question the label while it asks
 */
export function confirmTwice(control: HTMLButtonElement, question: () => string, act: () => void) {
  let label = '', timer = 0, armedAt = 0;
  const disarm = () => {
    if (!timer) return;
    clearTimeout(timer); timer = 0;
    control.classList.remove('armed'); control.textContent = label;
  };
  control.setAttribute('aria-live', 'polite');
  control.addEventListener('click', (e) => {
    if (timer) {
      // the second click of a double click is no answer
      if (e.detail > 1 || e.timeStamp - armedAt < 500) return;
      disarm(); act(); return;
    }
    label = control.textContent ?? '';
    armedAt = e.timeStamp;
    control.classList.add('armed'); control.textContent = question();
    timer = window.setTimeout(disarm, 4000);
  });
  control.addEventListener('keydown', (e) => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); // a held key is one press
    if (e.key === 'Escape' && timer) { e.stopPropagation(); disarm(); }
  });
  document.addEventListener('pointerdown', (e) => { if (!control.contains(e.target as Node)) disarm(); });
  control.addEventListener('blur', disarm);
}
