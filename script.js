// Words and pictures live in data/*.json and can be edited in Pages CMS.
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const box = (tag, cls, ...kids) => { const e = el(tag, "", cls); e.append(...kids.filter(Boolean)); return e; };
const src = p => p.replace(/^\/+/, "");
const photo = (p, alt, cls = "photo") => p ? Object.assign(el("img", "", cls), { src: src(p), alt: alt || "", loading: "lazy" }) : null;
const link = (href, text) => Object.assign(el("a", text), { href });
const slot = (id, n = 0) => document.querySelectorAll(`#${id} > div`)[n];
// Anything still in [square brackets] is an unfinished note, so visitors never see it.
const clean = v =>
  typeof v === "string" ? v.replace(/\[[^\]]*\]/g, "").trim() :
  Array.isArray(v) ? v.map(clean) :
  v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v;
// The preloader counts what has really arrived: seven data files, four fonts and the page itself.
const loader = document.getElementById("loader");
let arrived = 0;
const step = () => {
  const done = Math.min(++arrived / 12, 1);
  loader.querySelector("i").style.transform = `scaleX(${done})`;
  loader.querySelector(".percent").textContent = Math.round(done * 100) + "%";
  if (done === 1) setTimeout(() => loader.classList.add("done"), 250);
};
const track = p => p.catch(() => {}).then(step);
["300 1em Spectral", "italic 300 1em Spectral", "400 1em Inter", '1em "Mrs Saint Delafield"']
  .forEach(f => track(document.fonts.load(f)));
// A very slow connection should not keep anyone waiting at the door.
setTimeout(() => loader.classList.add("done"), 8000);

// Reading focus: the block you are reading is sharp, the rest stay faint, and a thin line marks your place.
// Without this script, or with reduced motion switched on, everything is simply shown in full.
const reveal = () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const groups = [[...document.getElementById("top").children]];
  // Work gallery, certifications, skills and contact slide up slowly instead, once.
  const slides = ["gallery", "certifications", "skills"];
  document.querySelectorAll("main section").forEach(s => {
    if (slides.includes(s.id)) return;
    let lead = [s.querySelector(":scope > h2")];
    s.querySelectorAll(":scope > div > *").forEach(n => {
      if (n.matches("h3, p")) return lead.push(n); // a heading or introduction stays with what follows it
      groups.push([...lead, n]);
      lead = [];
    });
    if (lead.length) groups.push(lead);
  });
  groups.flat().forEach(n => n.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver(entries => {
      entries.filter(x => x.isIntersecting).forEach((x, i) => {
        x.target.style.transitionDelay = Math.min(i, 5) * 150 + "ms";
        x.target.classList.add("in");
        seen.unobserve(x.target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    const picked = slides.map(id => `#${id} > h2, #${id} > div > *:not(.certs)`).join();
    document.querySelectorAll(picked + ", #certifications .cert, #contact > *").forEach(n => {
      n.classList.add("slide");
      seen.observe(n);
    });
  }

  const rule = document.body.appendChild(el("div", "", "rule"));
  let current = null, queued = false;
  const update = () => {
    queued = false;
    const line = innerHeight * 0.45;
    const away = g => Math.max(g[0].getBoundingClientRect().top - line, line - g[g.length - 1].getBoundingClientRect().bottom, 0);
    let next = groups.reduce((best, g) => away(g) < away(best) ? g : best);
    if (scrollY < 40) next = groups[0];
    else if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) next = groups[groups.length - 1];
    if (next !== current) {
      if (current) current.forEach(n => n.classList.remove("in"));
      next.forEach(n => n.classList.add("in"));
      current = next;
      rule.getAnimations().forEach(x => { x.cancel(); x.play(); });
    }
    // No line beside the opening, the timeline (it has its own) or the drawing wall.
    const first = current[0].getBoundingClientRect(), last = current[current.length - 1].getBoundingClientRect();
    rule.hidden = current === groups[0] || current.some(n => n.closest(".track"));
    rule.style.top = first.top + scrollY + "px";
    rule.style.height = last.bottom - first.top + "px";
    rule.style.left = Math.max(first.left - 16, 4) + "px";
  };
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", later, { passive: true });
  addEventListener("resize", later);
  new ResizeObserver(later).observe(document.body);
  update();
};

const load = async n => {
  try { return clean(window.DATA ? window.DATA[n] : await (await fetch(`data/${n}.json`, { cache: "no-cache" })).json()); }
  finally { step(); }
};

// Profiles and the CV open in a new tab, so visitors keep their place here. Email opens the mail app.
new MutationObserver(() => document.querySelectorAll('#contact .links a:not([href^="mailto:"])')
  .forEach(a => { a.target = "_blank"; a.rel = "noopener"; }))
  .observe(document.getElementById("contact"), { childList: true, subtree: true });

// Small copies for the grids; the larger picture loads only when someone taps it.
const small = path => path.replace(/media\/images\/(certs|gallery)\//, "media/images/thumbs/");
const thumbnail = (path, thumb, alt) => {
  const img = photo(thumb || small(path), alt);
  img.loading = "lazy"; img.decoding = "async"; img.dataset.full = src(path);
  return img;
};

(async () => {
  try {
    let [site, research, work, beyond, record, certificates, gallery] =
      await Promise.all(["site", "research", "work", "beyond", "record", "certificates", "gallery"].map(load));
    site.story = site.story.filter(x => x.text);
    beyond = beyond.filter(x => x.text || x.image);

    // Hero: the name large in the top corner, one small sentence in the opposite one.
    const hero = el("h1", "", "name"), fit = el("span", "", "fit");
    const [first, ...rest] = site.name.split(" ");
    fit.append(el("span", first), " ", el("span", rest.join(" ")));
    hero.append(fit);
    const statement = el("p", "", "statement");
    statement.append("An ", el("strong", "Agricultural and Environmental Engineer"), " with interests in research, systems and technology.");
    const top = document.getElementById("top");
    top.append(hero, statement);
    // Phones: the name fills the width. Wider screens: about two thirds, limited by the screen's height.
    const size = () => {
      const style = getComputedStyle(top), room = top.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const wide = matchMedia("(min-width: 760px)").matches;
      hero.style.fontSize = "100px";
      let px = 100 * (wide ? room * 0.62 : room) / fit.getBoundingClientRect().width;
      if (wide) px = Math.min(px, innerHeight * 0.3);
      hero.style.fontSize = Math.floor(px * 10) / 10 + "px";
    };
    size();
    document.fonts.ready.then(size);
    document.fonts.load('300 1em Spectral').then(size, () => {});
    addEventListener("resize", size);

    const row = (label, text) => box("div", "row", el("div", label, "label"), box("div", "", ...text.split("\n\n").map(t => { const p = el("p"); p.append(...t.split("*").map((part, i) => i % 2 ? el("em", part) : part)); return p; })));
    slot("about").append(...site.story.map(x => row(x.label, x.text)));
    if (site.future) slot("about").append(row("Where next.", site.future));
    slot("experience").className = "track";
    slot("experience").append(
      el("h3", "Research experience", "part"),
      ...research.map(r => box("article", "item", el("h4", r.title),
        el("p", r.authors + " (" + r.status + ").", "small"), el("p", r.text), photo(r.image, r.title))),
      el("h3", "Work experience", "part"),
      el("p", "Some of my practical experience includes:"),
      ...work.map(w => box("article", "item", el("h4", w.title), box("ul", "", ...(w.points || []).map(t => el("li", t))))));
    slot("gallery").append(el("p", "A visual collection of activities, projects and moments from my academic and practical experiences."),
      ...gallery.map(g => box("article", "item", el("h4", g.group),
        !(g.photos || []).length && box("ul", "", ...(g.items || []).map(t => el("li", t))),
        box("div", "shots", ...(g.photos || []).filter(p => p.image).map(p => {
          const open = Object.assign(link(src(p.image), ""), { className: "shot" });
          open.append(thumbnail(p.image, p.thumb, p.caption || g.group));
          return box("figure", "", open, p.caption && el("figcaption", p.caption));
        })))));
    slot("certifications").append(box("div", "certs", ...[...certificates].sort((a, b) => String(b.issued || "").localeCompare(String(a.issued || ""))).map(c => {
      const open = c.image && Object.assign(link(src(c.image), ""), { target: "_blank", rel: "noopener" });
      if (open) open.append(thumbnail(c.image, c.thumb, "Certificate: " + c.title));
      return box("figure", "cert", open);
    })));
    slot("skills").className = "";
    slot("skills").append(...record.map((g, i) => box("div", "skill-group",
      el("span", String(i + 1).padStart(2, "0"), "num"),
      box("div", "", el("h3", g.group), box("ul", "tags", ...(g.items || []).map(t => el("li", t)))))));
    // Side quests: one continuous story, each interest named where its part begins.
    slot("quests").className = "story";
    slot("quests").append(...beyond.map(x => {
      const parts = x.text.split("\n\n").map(t => el("p", t));
      if (x.title) parts[0].prepend(el("h3", x.title), " ");
      return box("div", "", ...parts, photo(x.image, x.title));
    }));

    const foot = document.getElementById("contact");
    const line = (label, href) => href && link(href, label);
    foot.append(el("h2", "Write to me."), ...(site.contact_intro || "").split("\n\n").map(t => el("p", t)),
      box("div", "links", line(site.email, site.email && "mailto:" + site.email),
        line(site.linkedin && site.linkedin.replace(/^https?:\/\/(www\.)?/, ""), site.linkedin), line(site.x && site.x.replace(/^https?:\/\/(www\.)?/, ""), site.x), line("View my CV", site.cv && src(site.cv))),
      document.getElementById("wall"),
      el("p", "Thank you for reading.", "thanks"), el("div", site.signature, "sign"));
    follow();
  } catch (e) {
    document.getElementById("top").append(el("p", "The page could not load. Please refresh."));
  } finally {
    step();
    reveal();
  }
})();

// Side index, "where am I" label, and the slow fade of what you have read.
const menu = document.getElementById("menu"), index = document.getElementById("index");
const openIndex = on => { index.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); };
menu.onclick = () => openIndex(!index.classList.contains("open"));
index.onclick = e => e.target.closest("a") && openIndex(false);
addEventListener("keydown", e => e.key === "Escape" && openIndex(false));
function follow() {
  const parts = [...document.querySelectorAll("header, main section, footer")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const update = () => {
    let current = parts[0];
    parts.forEach(p => {
      const r = p.getBoundingClientRect();
      if (r.top < innerHeight * .4) current = p;
      p.style.opacity = calm.matches || p.tagName === "FOOTER" ? 1 : Math.max(.08, Math.min(1, (r.bottom - 60) / (innerHeight * .45)));
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = parts.at(-1);
    index.querySelectorAll("a").forEach(a => a.toggleAttribute("aria-current", a.hash === "#" + current.id));
    const here = index.querySelector("[aria-current]")?.textContent || "";
    document.getElementById("where").textContent = here === "Hi" ? "" : here;
    document.querySelector(".bar").classList.toggle("at-top", scrollY < 40);
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

// Light and dark switch, remembered on this device.
const themeButton = document.getElementById("theme"), root = document.documentElement;
const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
const label = () => themeButton.setAttribute("aria-pressed", isDark());
// Light spreads out from the button when you switch it on, and draws back into it when you switch it off.
themeButton.onclick = () => {
  const toDark = !isDark();
  const flip = () => {
    root.dataset.theme = toDark ? "dark" : "light";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    label();
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return flip();
  const r = themeButton.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const circle = size => `circle(${size}px at ${x}px ${y}px)`;
  root.classList.add("switching");
  root.classList.toggle("lights-off", toDark);
  const change = document.startViewTransition(flip);
  let spread;
  change.ready.then(() => spread = root.animate(
    { clipPath: toDark ? [circle(reach), circle(0)] : [circle(0), circle(reach)] },
    { duration: 800, easing: "ease-in-out", fill: "forwards", pseudoElement: `::view-transition-${toDark ? "old" : "new"}(root)` }
  )).catch(() => {});
  change.finished.finally(() => {
    spread?.cancel(); // otherwise the held circle clips the next switch
    root.classList.remove("switching", "lights-off");
  });
};
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", label);
label();

// Tab icon matches the device's own light or dark setting.
const tabIcon = document.querySelector('link[rel="icon"]'), deviceDark = matchMedia("(prefers-color-scheme: dark)");
const lightIcon = tabIcon.getAttribute("href"), darkIcon = window.DARK_ICON || "media/favicon-dark.png";
const setIcon = () => tabIcon.setAttribute("href", deviceDark.matches ? darkIcon : lightIcon);
deviceDark.addEventListener("change", setIcon);
setIcon();

// Tap a certificate to see it large, without leaving the page.
document.addEventListener("click", e => {
  const a = e.target.closest(".cert a, a.shot");
  if (!a) return;
  e.preventDefault();
  const big = document.createElement("dialog"), img = document.createElement("img");
  const shown = a.querySelector("img");
  img.src = shown.dataset.full || shown.src; img.alt = shown.alt;
  big.className = "viewer";
  big.innerHTML = '<div class="close"><button type="button">Close</button></div>';
  big.querySelector("button").addEventListener("click", () => big.close());
  big.append(img);
  big.addEventListener("click", x => { if (x.target === big) big.close(); });
  big.addEventListener("close", () => big.remove());
  document.body.append(big);
  big.showModal();
});
