/**
 * Life of an open 3D model on a page. Only one model is open at a time, and an open one is closed (its memory given back) when the visitor
 * leaves the page, hides the tab for long, or scrolls away and does not return. The files stay in the browser's cache, so opening again is quick.
 */
let open = null;

/** @param close puts the still picture back and releases the viewer. Returns end(), to call when the model closes for any reason. */
export function beginSession(element, close, { away = 90000 } = {}) {
  open?.(); let timer = 0, seen = true;
  const shut = () => { end(); close(); }, check = () => { clearTimeout(timer); timer = 0; if (!seen || document.hidden) timer = setTimeout(shut, away); };
  const io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; check(); }); io.observe(element);
  document.addEventListener('visibilitychange', check); addEventListener('pagehide', shut);
  function end() { clearTimeout(timer); io.disconnect(); document.removeEventListener('visibilitychange', check); removeEventListener('pagehide', shut); if (open === shut) open = null; }
  open = shut; return end;
}
