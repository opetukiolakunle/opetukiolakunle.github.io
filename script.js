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
const slot = id => document.querySelector(`#${id} > div`);
// Anything still in [square brackets] is an unfinished note, so visitors never see it.
const clean = v =>
  typeof v === "string" ? v.replace(/\[[^\]]*\]/g, "").trim() :
  Array.isArray(v) ? v.map(clean) :
  v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v;
const load = async n => clean(window.DATA ? window.DATA[n] : await (await fetch(`data/${n}.json`, { cache: "no-cache" })).json());

(async () => {
  try {
    let [site, timeline, projects, beyond, record] =
      await Promise.all(["site", "timeline", "projects", "beyond", "record"].map(load));
    site.story = site.story.filter(x => x.text);
    projects = projects.filter(x => x.title);
    beyond = beyond.filter(x => x.text || x.image);
    document.getElementById("top").append(...[
      photo(site.portrait, site.name, "portrait"), el("h1", site.name),
      site.opening && el("p", site.opening, "opening"), el("p", site.intro, "small")].filter(Boolean));
    slot("story").append(...site.story.map(s => box("div", "row", el("div", s.label, "label"), el("p", s.text))));
    slot("journey").append(...timeline.map(t => box("article", "entry",
      el("div", t.date, "small"), el("h3", t.title), el("p", t.summary), photo(t.image, t.title),
      t.reflection && box("details", "", el("summary", "What I took from it"), el("p", t.reflection)))));
    slot("work").append(...projects.map(p => box("article", "project",
      el("h3", p.title), el("p", p.role, "small"), el("p", p.text), photo(p.image, p.title),
      p.link && link(p.link, "See the work"))));
    slot("beyond").className = "cards";
    slot("beyond").append(...beyond.map(b => box("article", "", el("h3", b.title), el("p", b.text), photo(b.image, b.title))));
    slot("future").append(el("p", site.future, "future"));
    slot("record").append(...record.map(r => box("details", "", el("summary", r.group), ...r.items.map(i => el("p", i)))));
    const empty = { story: !site.story.length, journey: !timeline.length, work: !projects.length, beyond: !beyond.length, future: !site.future, record: !record.length };
    Object.keys(empty).filter(id => empty[id]).forEach(id => {
      document.getElementById(id).remove();
      document.querySelector(`nav a[href="#${id}"]`)?.remove();
    });
    // Number only the chapters that are showing.
    document.querySelectorAll("main section:not(#record) .chapter").forEach((c, i) => c.textContent = "Chapter " + ["I", "II", "III", "IV", "V"][i]);
    const foot = document.getElementById("contact");
    foot.append(el("h2", "Write to me."), el("p", "If something here speaks to you, I would like to hear from you."));
    if (site.email) foot.append(box("p", "", link("mailto:" + site.email, "Email")));
    if (site.linkedin) foot.append(box("p", "", link(site.linkedin, "LinkedIn")));
    if (site.cv) foot.append(box("p", "", link(src(site.cv), "Download my CV")));
    foot.append(el("div", site.signature, "sign"));
  } catch (e) {
    site.story = site.story.filter(x => x.text);
    projects = projects.filter(x => x.title);
    beyond = beyond.filter(x => x.text || x.image);
    document.getElementById("top").append(el("p", "The page could not load. Please refresh."));
  }
})();
