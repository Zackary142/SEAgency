const SITE = window.SITE;

document.querySelectorAll("[data-brand]").forEach(el => { el.textContent = SITE.name; });
document.querySelectorAll("[data-brand-email]").forEach(el => { el.textContent = SITE.email; });
document.querySelectorAll("[data-brand-email-link]").forEach(el => { el.textContent = SITE.email; el.href = `mailto:${SITE.email}`; });
document.title = document.body.dataset.page
  ? `${document.body.dataset.page} | ${SITE.name}`
  : `${SITE.name} | ${SITE.tagline}`;
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

/* Studio products, listed in site.config.js. */
const productList = document.getElementById("products");
if (productList && Array.isArray(SITE.products) && SITE.products.length) {
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "";
  productList.innerHTML = SITE.products.map(p => {
    const url = safeUrl(p.url);
    const live = /^live$/i.test(p.status || "");
    const title = url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(p.name)} <span class="arrow">&rarr;</span></a>`
      : esc(p.name);
    const tags = (p.tags || []).map(esc).join(" &middot; ");
    const host = url ? new URL(url).host + new URL(url).pathname.replace(/\/$/, "") : "";
    const preview = url && p.preview ? `<div class="preview" data-src="${esc(url)}">
        <div class="preview-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="preview-url mono">${esc(host)}</span><a class="mono" href="${esc(url)}" target="_blank" rel="noopener">Open &nearr;</a></div>
        <div class="preview-screen">
          <button type="button" class="preview-cover"><span class="mono">Click to try it here</span></button>
        </div>
      </div>` : "";
    return `<article class="product${preview ? " has-preview" : ""}">
      <div class="product-top"><h3>${title}</h3>${p.status ? `<span class="pill mono${live ? " live" : ""}">${esc(p.status)}</span>` : ""}</div>
      <p>${esc(p.summary)}</p>
      ${tags ? `<span class="mono">${tags}</span>` : ""}
      ${preview}
    </article>`;
  }).join("");
  setUpPreviews(productList);
}

/* Keep a preview's scrolling inside its frame. Browsers let a framed page's
   scrollIntoView() and #links scroll this page too, which made it jump. Our
   products share this site's address, so we can reach into the frame and
   scroll only the frame instead; for any other site this quietly does nothing. */
function containScrolling(frame) {
  let win, doc;
  try { win = frame.contentWindow; doc = win.document; doc.documentElement; } catch { return; }
  if (!doc || win.__patchwickContained) return;
  win.__patchwickContained = true;
  doc.documentElement.style.overscrollBehavior = "contain";

  const scrollWithin = (el, opts) => {
    const o = typeof opts === "object" && opts ? opts : { block: opts === false ? "end" : "start" };
    const r = el.getBoundingClientRect();
    const h = win.innerHeight;
    let top = r.top + win.scrollY;
    const block = o.block || "start";
    if (block === "center") top -= (h - r.height) / 2;
    else if (block === "end") top -= h - r.height;
    else if (block === "nearest") {
      if (r.top >= 0 && r.bottom <= h) return;
      if (r.bottom > h) top -= h - r.height;
    }
    win.scrollTo({ top: Math.max(0, top), behavior: o.behavior === "smooth" ? "smooth" : "auto" });
  };
  win.Element.prototype.scrollIntoView = function (opts) { scrollWithin(this, opts); };

  const focus = win.HTMLElement.prototype.focus;
  win.HTMLElement.prototype.focus = function (opts) {
    focus.call(this, { ...(opts || {}), preventScroll: true });
    if (!(opts && opts.preventScroll)) scrollWithin(this, { block: "nearest" });
  };

  doc.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href*='#']");
    if (!a || e.defaultPrevented || a.target === "_blank") return;
    const url = new URL(a.href, win.location.href);
    if (url.origin + url.pathname !== win.location.origin + win.location.pathname || !url.hash) return;
    const id = decodeURIComponent(url.hash.slice(1));
    const target = doc.getElementById(id) || doc.getElementsByName(id)[0];
    e.preventDefault();
    if (target) scrollWithin(target, { block: "start", behavior: "smooth" });
    else win.scrollTo({ top: 0, behavior: "smooth" });
    try { win.history.pushState(null, "", url.hash); } catch {}
  }, true);
}

/* Live previews: the product's real site in a frame, drawn at a desktop or
   phone width and scaled down to fit the card. It only loads when the card is
   near the screen, and it ignores the mouse until clicked so it never steals
   the page's scrolling. */
function setUpPreviews(scope) {
  const boxes = scope.querySelectorAll(".preview");
  if (!boxes.length) return;
  const fit = screen => {
    const frame = screen.querySelector("iframe");
    if (!frame) return;
    const w = screen.clientWidth;
    const phone = w < 520;
    const vw = phone ? 390 : 1280, vh = phone ? 640 : 800;
    const scale = w / vw;
    frame.style.width = `${vw}px`;
    frame.style.height = `${vh}px`;
    frame.style.transform = `scale(${scale})`;
    screen.style.height = `${Math.round(vh * scale)}px`;
  };
  const load = box => {
    const screen = box.querySelector(".preview-screen");
    if (screen.querySelector("iframe")) return;
    const frame = document.createElement("iframe");
    frame.src = box.dataset.src;
    frame.title = `Live preview of ${box.dataset.src}`;
    frame.loading = "lazy";
    frame.tabIndex = -1;
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups");
    frame.addEventListener("load", () => { box.classList.add("loaded"); containScrolling(frame); });
    screen.prepend(frame);
    fit(screen);
  };
  const ro = new ResizeObserver(entries => entries.forEach(e => fit(e.target)));
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } }), { rootMargin: "400px 0px" })
    : null;
  boxes.forEach(box => {
    const screen = box.querySelector(".preview-screen");
    ro.observe(screen);
    io ? io.observe(box) : load(box);
    box.querySelector(".preview-cover").addEventListener("click", () => {
      load(box);
      box.classList.add("active");
      screen.querySelector("iframe").tabIndex = 0;
      screen.querySelector("iframe").focus();
    });
  });
  /* Fallback for sites we cannot patch: while someone is using a preview,
     undo any page scroll that did not come from them scrolling the page. */
  let userScrollAt = 0, lockY = window.scrollY;
  const markUser = () => { userScrollAt = performance.now(); };
  ["wheel", "touchmove", "keydown", "pointerdown"].forEach(t => window.addEventListener(t, markUser, { passive: true }));
  window.addEventListener("scroll", () => {
    const using = [...boxes].some(box => box.classList.contains("active") && box.contains(document.activeElement));
    if (using && performance.now() - userScrollAt > 400) window.scrollTo(0, lockY);
    else lockY = window.scrollY;
  }, { passive: true });

  /* Clicking anywhere else hands the mouse back to the page. */
  document.addEventListener("pointerdown", e => {
    boxes.forEach(box => {
      if (!box.contains(e.target)) {
        box.classList.remove("active");
        const f = box.querySelector("iframe");
        if (f) f.tabIndex = -1;
      }
    });
  });
}

/* Enquiry form is not wired up yet; it will post to SEAgency-API. */
document.getElementById("enquiry")?.addEventListener("submit", e => {
  e.preventDefault();
  document.getElementById("f-status").textContent = "This form is not connected yet. Please email us instead.";
});

/* Smooth scroll for in-page links, animated in JS so it behaves the same in every browser. */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function scrollToY(targetY) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  if (reduceMotion.matches || Math.abs(distance) < 2) { window.scrollTo(0, targetY); return; }
  const duration = Math.min(900, Math.max(450, Math.abs(distance) * 0.4));
  const start = performance.now();
  const step = now => {
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo(0, startY + distance * ease(t));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

document.addEventListener("click", e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = link.getAttribute("href").slice(1);
  const target = id ? document.getElementById(id) : document.body;
  if (!target) return;
  e.preventDefault();
  const y = id ? target.getBoundingClientRect().top + window.scrollY - 24 : 0;
  scrollToY(Math.max(0, y));
  try { history.pushState(null, "", id ? `#${id}` : location.pathname); } catch {}
});
