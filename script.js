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
const load = async n => clean(window.DATA ? window.DATA[n] : await (await fetch(`data/${n}.json`, { cache: "no-cache" })).json());

// Profiles and the CV open in a new tab, so visitors keep their place here. Email opens the mail app.
new MutationObserver(() => document.querySelectorAll('#contact .links a:not([href^="mailto:"])')
  .forEach(a => { a.target = "_blank"; a.rel = "noopener"; }))
  .observe(document.getElementById("contact"), { childList: true, subtree: true });

(async () => {
  try {
    let [site, research, work, beyond, record, certificates, gallery] =
      await Promise.all(["site", "research", "work", "beyond", "record", "certificates", "gallery"].map(load));
    site.story = site.story.filter(x => x.text);
    beyond = beyond.filter(x => x.text || x.image);

    const hero = el("h1");
    hero.append("I\u2019m " + site.name + ". An ", el("strong", "Agricultural and Environmental Engineer"), " with interests in research, systems and technology.");
    document.getElementById("top").append(...[
      photo(site.portrait, site.name, "portrait"), hero,
      site.opening && el("p", site.opening, "opening"), link("#about", "About me")].filter(Boolean));

    const row = (label, text) => box("div", "row", el("div", label, "label"), box("div", "", ...text.split("\n\n").map(t => el("p", t))));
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
    const isSkills = r => r.group.toLowerCase() === "skills";
    slot("gallery").append(el("p", "A visual collection of activities, projects and moments from my academic and practical experiences."),
      ...gallery.map(g => box("article", "item", el("h4", g.group),
        !(g.photos || []).length && box("ul", "", ...(g.items || []).map(t => el("li", t))),
        box("div", "shots", ...(g.photos || []).filter(p => p.image).map(p => {
          const open = Object.assign(link(src(p.image), ""), { className: "shot" });
          open.append(photo(p.image, p.caption || g.group));
          return box("figure", "", open, p.caption && el("figcaption", p.caption));
        })))));
    slot("certifications").append(box("div", "certs", ...[...certificates].sort((a, b) => String(b.issued || "").localeCompare(String(a.issued || ""))).map(c => {
      const open = c.image && Object.assign(link(src(c.image), ""), { target: "_blank", rel: "noopener" });
      if (open) open.append(photo(c.image, "Certificate: " + c.title));
      return box("figure", "cert", open, box("figcaption", "", el("strong", c.title),
        el("span", [c.issuer, c.date].filter(Boolean).join(" \u00b7 "), "small")));
    })));
    slot("skills").className = "cards";
    slot("skills").append(...record.filter(isSkills).flatMap(r => r.items).map(i => box("article", "", el("p", i))));
    slot("quests").className = "cards";
    slot("quests").append(...beyond.map(b => box("article", "", el("h3", b.title), el("p", b.text), photo(b.image, b.title))));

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
    document.getElementById("where").textContent = index.querySelector("[aria-current]")?.textContent || "";
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

// Light and dark switch, remembered on this device.
const themeButton = document.getElementById("theme"), root = document.documentElement;
const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
const label = () => themeButton.setAttribute("aria-pressed", isDark());
themeButton.onclick = () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  label();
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
  const big = document.createElement("dialog"), img = a.querySelector("img").cloneNode();
  big.className = "viewer";
  big.innerHTML = '<form method="dialog"><button>Close</button></form>';
  big.append(img);
  big.addEventListener("click", x => { if (x.target === big) big.close(); });
  big.addEventListener("close", () => big.remove());
  document.body.append(big);
  big.showModal();
});
