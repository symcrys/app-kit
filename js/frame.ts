// The frame around the two drawings of the app view: one of them alone, the switch between them where there is room for
// one only, full screen, and the height of the legend while a pointer is down. The styles are css/frame.css.
//
// The markup the functions expect:
//
//   <body data-fig="a">                                  the drawing a narrow window shows
//     <main><div class="work">
//       <div class="workspace">
//         <div class="links">                            the column of the drawings; .info beside it
//           <div class="figs">
//             <div class="figswitch" role="group"><button type="button" data-fig="a" aria-pressed="true">…</button>…</div>
//             <div class="panel card p-a" style="padding:0">
//               <div class="panel-head"><span class="t">…</span>
//                 <div class="headerButtons"><button type="button" class="sym" data-large="a" aria-pressed="false">…</button></div>
//               </div>
//               <svg class="image">…</svg>
//             </div>
//             <div class="panel card p-b" style="padding:0">…</div>
//             <div class="legend" id="legend"></div>
//           </div>
//         </div>
//       </div>
//     </div></main>
//
// (.card gives the panel its look; its padding, from css/menus.css, is taken off on the element)
//
// and, in the toolbar, button#fullscreen-on and button.back#fullscreen-off (css/frame.css shows it in full screen only).

import { button, element, elements } from './page.ts';
import { closeMenus } from './menus.ts';

/** Panel shown alone (“a” or “b”), or null: both. */
export const largePanel = () => (document.body.classList.contains('large-a') ? 'a' : document.body.classList.contains('large-b') ? 'b' : null);

/** Show one panel alone, or with null both; the buttons [data-large] follow. The app redraws itself. */
export function setLarge(panel: string | null) {
  for (const p of ['a', 'b']) document.body.classList.toggle(`large-${p}`, p === panel);
  for (const b of elements('[data-large]')) b.setAttribute('aria-pressed', String(b.dataset.large === panel));
}

/** The drawing shown where there is room for one only (narrow window, phone). */
export function showPanel(fig: string) {
  document.body.dataset.fig = fig;
  for (const b of elements('.figswitch button')) b.setAttribute('aria-pressed', String(b.dataset.fig === fig));
}

/**
 * A drag can change the number of lines of the legend. The legend keeps its height as long as a pointer is down, so
 * that drawing and controls do not move under the finger.
 */
function holdLegend() {
  const legend = element('#legend', HTMLElement);
  // only the first finger counts: a second one lifting does not release the hold of a running drag
  const release = (e: PointerEvent) => { if (e.isPrimary) legend.style.height = ''; };
  window.addEventListener('pointerdown', (e) => { if (e.isPrimary) legend.style.height = `${legend.getBoundingClientRect().height}px`; }, true);
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
}

export interface Panels {
  /**
   * For the Escape key: leaves full screen.
   * @returns whether the view was in full screen
   */
  escape(): boolean;
}

export interface PanelOptions {
  /** Called after the size of the drawings has changed. */
  redraw?: () => void;
  /** Called before full screen is entered or left, e.g. to close a panel of the app that lies over the drawings. */
  beforeFullscreen?: () => void;
}

/** The buttons of the panels, of the switch and of full screen, and the legend. Call once, after setUpMenus. */
export function setUpPanels({ redraw = () => {}, beforeFullscreen = () => {} }: PanelOptions = {}): Panels {
  holdLegend();
  for (const b of elements('.figswitch button')) b.addEventListener('click', () => showPanel(b.dataset.fig ?? 'a'));
  for (const b of elements('[data-large]')) {
    b.addEventListener('click', () => {
      setLarge(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.large ?? null);
      redraw();
    });
  }
  const fullscreen = (on: boolean) => {
    closeMenus(null, true);
    beforeFullscreen();
    document.body.classList.toggle('fullscreen', on);
    redraw();
    button(on ? 'fullscreen-off' : 'fullscreen-on').focus();
  };
  button('fullscreen-on').addEventListener('click', () => fullscreen(true));
  button('fullscreen-off').addEventListener('click', () => fullscreen(false));
  return {
    escape() {
      if (!document.body.classList.contains('fullscreen')) return false;
      fullscreen(false);
      return true;
    },
  };
}
