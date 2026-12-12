/**
 * Smooth-scroll to an element, through Lenis when it is running so the two
 * never fight, or natively otherwise. `offset` keeps sticky bars clear.
 */
export function scrollToElement(el: HTMLElement, offset = 0) {
  const lenis = typeof window !== "undefined" ? window.__lenis : undefined;
  if (lenis) {
    lenis.scrollTo(el, { offset: -offset, duration: 1.1 });
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
}
