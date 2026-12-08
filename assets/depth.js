/* Homepage depth effects: pointer and scroll parallax for the backdrop layers,
   a tilt on the hero log, a header shadow once scrolled, and reveal-on-scroll.
   All of it is skipped when the visitor asks for reduced motion. */
(() => {
  const root = document.documentElement;
  const backdrop = document.querySelector(".backdrop");
  const header = document.querySelector("body > header");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  const onScroll = () => header?.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (still.matches || !backdrop) return;

  /* Each layer gets its own transform, so the browser only moves composited
     layers and never restyles the page. Depth = how far it moves per unit. */
  const layers = [
    [backdrop.querySelector(".glows"), -18, -60],
    [backdrop.querySelector(".gridlines"), -8, -140],
    [backdrop.querySelector(".forklines"), 10, -260]
  ].filter(l => l[0]);
  const log = document.querySelector(".hero-log .log");
  const tilt = log && window.matchMedia("(min-width: 861px)");

  /* Ease the layers towards the pointer and scroll position each frame, so movement feels weighted. */
  let maxScroll = 1;
  const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  measure();
  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("load", measure);

  let tx = 0, ty = 0, x = 0, y = 0, sy = 0, frame = 0;
  const tick = () => {
    x += (tx - x) * 0.06;
    y += (ty - y) * 0.06;
    const target = Math.min(window.scrollY / maxScroll, 1);
    sy += (target - sy) * 0.12;
    for (const [el, pointer, scroll] of layers) {
      el.style.transform = `translate3d(${(x * pointer).toFixed(2)}px,${(y * pointer + sy * scroll).toFixed(2)}px,0)`;
    }
    if (tilt?.matches && window.scrollY < innerHeight) {
      log.style.setProperty("--hx", x.toFixed(3));
      log.style.setProperty("--hy", y.toFixed(3));
    }
    frame = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(target - sy) > 0.001 ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
  window.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    tx = e.clientX / innerWidth * 2 - 1;
    ty = e.clientY / innerHeight * 2 - 1;
    wake();
  }, { passive: true });
  window.addEventListener("scroll", wake, { passive: true });

  /* Reveal sections and their cards as they arrive, staggered a little. */
  if (!("IntersectionObserver" in window)) return;
  const items = document.querySelectorAll("main section .sec-head, .service, .product, .step, .ws-points > div, .roles, .founder, #enquiry");
  root.classList.add("reveal-on");
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  items.forEach(el => {
    const siblings = [...el.parentElement.children].filter(c => c.matches(".service, .product, .step, .ws-points > div"));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty("--d", `${Math.min(i, 4) * 0.08}s`);
    el.classList.add("reveal");
    io.observe(el);
  });
})();
