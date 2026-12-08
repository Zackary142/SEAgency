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

  /* Ease the layers towards the pointer and scroll position each frame, so movement feels weighted. */
  let tx = 0, ty = 0, x = 0, y = 0, sy = 0, frame = 0;
  const tick = () => {
    x += (tx - x) * 0.06;
    y += (ty - y) * 0.06;
    const target = Math.min(window.scrollY / Math.max(1, document.body.scrollHeight - innerHeight), 1);
    sy += (target - sy) * 0.12;
    backdrop.style.setProperty("--mx", x.toFixed(3));
    backdrop.style.setProperty("--my", y.toFixed(3));
    backdrop.style.setProperty("--sy", sy.toFixed(4));
    root.style.setProperty("--hx", x.toFixed(3));
    root.style.setProperty("--hy", y.toFixed(3));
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
