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
// Bar and figure follow what has arrived, but never faster than 2.5 seconds from start to finish.
let arrived = 0;
const started = performance.now();
const step = () => { arrived++; };
const climb = () => {
  const done = Math.min(arrived / 12, (performance.now() - started) / 2500, 1);
  loader.querySelector("i").style.transform = `scaleX(${done})`;
  loader.querySelector(".percent b").textContent = Math.floor(done * 100);
  if (done < 1) return requestAnimationFrame(climb);
  setTimeout(() => loader.classList.add("done"), 200); // let 100 be seen
};
requestAnimationFrame(climb);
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
    document.querySelectorAll(picked + ", #certifications .cert, #contact > *:not(.written)").forEach(n => {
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

// The signature is written out stroke by stroke: a hidden pen path uncovers the lettering.
const SIGNATURE = `<svg viewBox="-20 -752 1468 846" role="img" aria-label="Gbrl."><mask id="ink" maskUnits="userSpaceOnUse" x="-20" y="-752" width="1468" height="846"><g transform="translate(-20 -752) scale(0.9175)" fill="none" stroke="#fff" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"><path d="M28 258C39 261 71 276 95 278C119 280 136 281 170 272C204 263 257 245 300 224C343 203 396 170 430 145C464 120 490 93 505 75C520 57 526 43 520 36C514 29 492 28 470 32C448 36 423 44 390 62C357 80 307 111 270 138C233 165 199 194 170 225C141 256 111 293 95 322C79 351 72 380 76 400C80 420 95 431 116 440C137 449 164 459 200 456C236 453 283 438 330 420C377 402 432 376 480 350C528 324 573 294 620 262C667 230 719 186 760 155C801 124 850 88 868 75"/><path d="M868 75C844 96 768 155 722 200C676 245 632 294 590 345C548 396 513 446 470 505C427 564 372 646 330 700C288 754 248 800 215 830C182 860 152 874 130 878C108 882 92 867 80 852C68 837 62 812 60 790C58 768 58 724 66 718C74 712 84 747 105 756C126 765 162 773 195 772C228 771 262 762 300 752C338 742 380 731 420 715C460 699 522 665 542 655"/><path d="M600 720C617 693 658 622 700 560C742 498 799 412 850 345C901 278 992 172 1005 158C1018 144 961 214 925 262C889 310 832 384 790 445C748 506 697 579 670 625C643 671 640 692 628 720C616 748 603 773 598 790C593 807 593 818 600 822C607 826 624 825 640 815C656 805 684 781 698 760C712 739 722 712 726 690C730 668 728 643 720 625C712 607 692 590 675 580C658 570 636 566 620 568C604 570 586 583 578 595C570 607 568 624 570 640C572 656 578 676 590 690C602 704 622 714 640 722C658 730 678 740 700 740C722 740 745 734 770 724C795 714 824 697 850 680C876 663 915 630 928 620"/><path d="M900 650C904 644 917 627 922 612C927 597 920 575 932 560C944 545 986 523 992 522C998 521 977 542 970 555C963 568 953 586 952 600C951 614 961 629 964 640C967 651 974 657 970 668C966 679 953 690 938 704C923 718 894 739 882 755C870 771 864 791 866 800C868 809 878 810 892 808C906 806 925 800 950 785C975 770 1015 740 1040 720C1065 700 1090 677 1100 668"/><path d="M1100 668C1115 644 1153 574 1190 522C1227 470 1280 401 1320 355C1360 309 1396 270 1430 245C1464 220 1504 208 1525 202C1546 196 1556 198 1558 208C1560 218 1553 238 1535 265C1517 292 1481 335 1450 370C1419 405 1384 442 1350 475C1316 508 1277 540 1245 566C1213 592 1182 604 1160 628C1138 652 1128 686 1116 710C1104 734 1093 754 1090 772C1087 790 1091 808 1100 816C1109 824 1123 826 1142 820C1161 814 1187 798 1215 780C1243 762 1278 738 1310 715C1342 692 1393 652 1410 640"/><path d="M1392 842C1399 833 1429 799 1436 790"/></g></mask><g mask="url(#ink)"><path d="M64 -85Q97 -59 161 -59Q188 -59 225 -64Q260 -105 366.0 -256.5Q472 -408 528 -462Q532 -465 532.0 -470.5Q532 -476 529 -476L462 -436Q396 -396 300.0 -356.0Q204 -316 131 -316Q21 -316 21 -385Q21 -425 59 -482Q0 -485 0 -509Q0 -514 4.5 -519.0Q9 -524 12.0 -524.0Q15 -524 33.5 -517.5Q52 -511 80 -510Q148 -596 253.0 -664.0Q358 -732 437 -732Q482 -732 482 -709Q482 -680 420.0 -630.0Q358 -580 265.5 -536.5Q173 -493 99 -484Q77 -446 77 -417Q77 -354 185 -354Q246 -354 356.0 -402.5Q466 -451 578 -537Q733 -658 754 -681Q760 -690 766.5 -690.0Q773 -690 778.0 -685.0Q783 -680 783.0 -674.0Q783 -668 776 -664Q695 -599 615.0 -512.5Q535 -426 486.5 -361.5Q438 -297 371.5 -204.0Q305 -111 278 -75Q343 -92 402.0 -117.5Q461 -143 473 -157Q483 -157 483 -146Q483 -131 410.5 -99.5Q338 -68 256 -47Q158 74 83 74Q53 74 38.5 42.5Q24 11 24.0 -25.5Q24 -62 30.5 -84.5Q37 -107 45.5 -107.0Q54 -107 57.0 -104.0Q60 -101 61.5 -94.5Q63 -88 64 -85ZM387 -697Q335 -697 252.5 -639.5Q170 -582 119 -513Q209 -527 313.5 -588.5Q418 -650 418 -682Q418 -697 387 -697ZM102 25Q141 25 198 -34Q160 -28 118.0 -28.0Q76 -28 56 -48Q48 -47 48.0 -31.5Q48 -16 50.5 -5.5Q53 5 65.5 15.0Q78 25 102 25ZM792 -162H815Q722 -78 631 -66Q609 -34 579.5 -11.0Q550 12 530 12Q506 12 506.0 -16.0Q506 -44 531 -96Q487 -135 487 -183Q487 -209 505.0 -225.0Q523 -241 556.0 -241.0Q589 -241 609 -231Q707 -383 834 -552L877 -609Q887 -620 897 -620Q912 -620 914 -605V-598Q914 -596 909 -589Q712 -330 634 -215Q660 -189 660.0 -154.0Q660 -119 643 -85Q711 -93 792 -162ZM517 -181Q517 -151 544 -122Q563 -157 599 -214Q585 -222 568 -222Q517 -222 517 -181ZM567 -103Q591 -88 616 -85Q634 -117 634.0 -144.0Q634 -171 620 -193Q586 -143 567 -103ZM563 -32Q580 -32 604 -65Q580 -65 556 -78Q551 -61 551 -53Q551 -32 563 -32ZM1017 -166Q1024 -171 1030.0 -171.0Q1036 -171 1036 -164V-162Q961 -102 888.0 -49.5Q815 3 781 3Q756 3 756.0 -24.0Q756 -51 780.0 -78.0Q804 -105 827.5 -125.0Q851 -145 851.0 -151.5Q851 -158 843.5 -166.5Q836 -175 831 -178Q814 -161 757 -116L753 -131Q816 -181 826 -198V-207Q826 -232 831.0 -241.0Q836 -250 855.0 -266.0Q874 -282 881.0 -282.0Q888 -282 893.5 -277.0Q899 -272 899.0 -267.0Q899 -262 895.5 -255.5Q892 -249 888.5 -244.5Q885 -240 879.0 -233.5Q873 -227 871.5 -224.5Q870 -222 868.5 -216.0Q867 -210 862.0 -206.0Q857 -202 857.0 -196.0Q857 -190 865.0 -169.5Q873 -149 873.0 -139.5Q873 -130 836.0 -94.5Q799 -59 799 -37Q799 -25 810 -25Q824 -25 862 -50L874 -58Q939 -103 996 -149ZM1258 -166Q1265 -171 1271.0 -171.0Q1277 -171 1277 -164V-162Q1173 -76 1119 -42Q1049 11 1001 11Q959 11 959 -39Q959 -106 1045.5 -237.5Q1132 -369 1240.0 -474.0Q1348 -579 1403 -579Q1428 -579 1428 -557Q1428 -502 1296.5 -375.5Q1165 -249 1038 -160Q1001 -89 1001.0 -52.0Q1001 -15 1027.0 -15.0Q1053 -15 1095 -45Q1166 -87 1233 -145ZM1378 -547Q1336 -547 1229.0 -426.0Q1122 -305 1052 -184Q1167 -266 1277.0 -384.5Q1387 -503 1387 -538Q1387 -547 1378 -547ZM1288.5 -41.0Q1298 -41 1303.5 -35.0Q1309 -29 1309.0 -18.0Q1309 -7 1294.0 10.0Q1279 27 1268.0 27.0Q1257 27 1252.0 20.5Q1247 14 1247.0 5.5Q1247 -3 1263.0 -22.0Q1279 -41 1288.5 -41.0Z"/></g></svg>`;
const signature = name => {
  const sign = el("div", "", "sign");
  if (name !== "Gbrl.") { sign.textContent = name; return sign; } // the drawing only spells this name
  sign.innerHTML = SIGNATURE;
  sign.classList.add("written");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    sign.querySelector("svg > g").removeAttribute("mask");
    return sign;
  }
  const strokes = [...sign.querySelectorAll("mask path")];
  strokes.forEach(p => p.style.visibility = "hidden");
  const write = async () => {
    for (const p of strokes) {
      const length = p.getTotalLength();
      p.style.visibility = "";
      p.style.strokeDasharray = `${length} ${length + 100}`;
      await p.animate({ strokeDashoffset: [length, 0] }, { duration: 45 + length * 0.195, easing: "ease-in-out", fill: "backwards" }).finished;
    }
    sign.querySelector("svg > g").removeAttribute("mask");
  };
  const seen = new IntersectionObserver(([x]) => {
    if (!x.isIntersecting) return;
    seen.disconnect();
    setTimeout(write, 350); // let "Thank you for reading" settle first
  }, { threshold: 0.8 });
  seen.observe(sign);
  return sign;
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
    foot.append(el("h2", "Get in touch."), ...(site.contact_intro || "").split("\n\n").map(t => el("p", t)),
      box("div", "links", line(site.email, site.email && "mailto:" + site.email),
        line(site.linkedin && site.linkedin.replace(/^https?:\/\/(www\.)?/, ""), site.linkedin), line(site.x && site.x.replace(/^https?:\/\/(www\.)?/, ""), site.x), line("View my CV", site.cv && src(site.cv))),
      document.getElementById("wall"),
      el("p", "Thank you for reading.", "thanks"), signature(site.signature));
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
