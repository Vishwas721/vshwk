/**
 * holdFixed — keep `position: fixed` descendants in place while an ancestor
 * is transformed.
 *
 * A transform on an ancestor (sidebar push, curtain sink) turns it into the
 * containing block of its fixed descendants, so pinned sections and fixed
 * canvases jump to the top of the page and vanish (leaving the page's bare
 * background). This shifts each of them by the current scroll offset with
 * the CSS `translate` property (separate from GSAP's `transform`), which puts
 * them back exactly where they were on screen.
 *
 * Returns a function that undoes it. Call it while scrolling is stopped.
 */
export function holdFixed(root: HTMLElement): () => void {
  const x = window.scrollX;
  const y = window.scrollY;
  if (!x && !y) return () => {};

  const held: { el: HTMLElement; prev: string }[] = [];
  root.querySelectorAll<HTMLElement>("*").forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed" || (cs.translate && cs.translate !== "none")) return;
    held.push({ el, prev: el.style.translate });
    el.style.translate = `${x}px ${y}px`;
  });

  return () => {
    held.forEach(({ el, prev }) => (el.style.translate = prev));
  };
}
