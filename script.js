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
const SIGNATURE = `<svg viewBox="-20 -752 2214 846" role="img" aria-label="Gabriel"><mask id="ink" maskUnits="userSpaceOnUse" x="-20" y="-752" width="2214" height="846"><g transform="translate(-20 -752) scale(1.3838)" fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"><path d="M18 172C27 175 46 188 70 188C94 188 128 182 160 170C192 158 232 135 260 118C288 101 311 84 325 70C339 56 344 42 343 34C342 26 330 24 318 24C306 24 293 22 270 32C247 42 208 63 180 85C152 107 121 138 100 165C79 192 58 228 52 250C46 272 49 287 62 296C75 305 102 308 130 304C158 300 195 289 230 275C265 261 302 244 340 222C378 200 421 171 460 142C499 113 556 65 575 50"/><path d="M575 50C559 63 509 102 480 130C451 158 427 183 400 215C373 247 350 279 320 320C290 361 248 421 220 460C192 499 172 531 150 552C128 573 105 586 88 588C71 590 54 576 46 562C38 548 40 519 40 505C40 491 42 478 47 478C52 478 54 501 68 507C82 513 106 516 130 514C154 512 183 505 210 498C237 491 265 480 290 470C315 460 347 442 358 436"/><path d="M545 398C542 397 538 391 525 392C512 393 489 395 470 405C451 415 428 432 410 450C392 468 369 500 360 515C351 530 351 536 355 540C359 544 371 546 385 540C399 534 421 521 440 505C459 489 482 463 500 445C518 427 542 396 545 395C548 394 532 426 520 440C508 454 483 466 470 480C457 494 447 514 442 525C437 536 437 544 442 548C447 552 455 552 470 546C485 540 508 526 530 512C552 498 580 477 600 462C620 447 640 430 648 424"/><path d="M636 436C647 421 674 381 700 345C726 309 759 258 790 218C821 178 882 102 884 102C886 102 831 173 800 215C769 257 727 312 700 352C673 392 656 423 640 452C624 481 609 509 604 525C599 541 604 545 610 546C616 547 629 543 642 532C655 521 680 495 690 478C700 461 701 445 700 430C699 415 692 397 682 388C672 379 653 376 640 376C627 376 610 379 602 386C594 393 591 406 594 420C597 434 610 458 622 470C634 482 648 491 668 492C688 493 716 489 740 478C764 467 802 434 815 425"/><path d="M800 438C808 431 832 410 845 395C858 380 876 350 876 346C876 342 848 359 842 368C836 377 836 390 838 402C840 414 857 429 856 440C855 451 840 459 830 470C820 481 803 494 796 505C789 516 785 529 788 535C791 541 800 546 815 540C830 534 854 519 880 500C906 481 950 444 970 428C990 412 997 406 1002 402"/><path d="M1002 402C997 410 983 432 970 452C957 472 934 506 925 522C916 538 912 541 915 545C918 549 929 552 945 545C961 538 985 523 1010 505C1035 487 1081 449 1095 438"/><path d="M1085 448C1086 455 1084 489 1092 492C1100 495 1123 477 1135 468C1147 459 1156 450 1165 438C1174 426 1186 405 1188 395C1190 385 1188 378 1180 378C1172 378 1154 384 1140 395C1126 406 1107 424 1095 442C1083 460 1072 484 1068 500C1064 516 1063 533 1070 540C1077 547 1092 546 1110 542C1128 538 1153 531 1180 515C1207 499 1255 459 1270 448"/><path d="M1270 448C1283 427 1318 363 1350 320C1382 277 1432 221 1465 190C1498 159 1532 143 1550 134C1568 125 1574 130 1576 138C1578 146 1576 158 1560 180C1544 202 1508 243 1480 272C1452 301 1420 329 1390 355C1360 381 1321 404 1300 428C1279 452 1270 481 1264 500C1258 519 1256 536 1262 544C1268 552 1282 552 1300 546C1318 540 1341 525 1370 505C1399 485 1457 438 1474 424"/><path d="M1022 368C1027 362 1047 338 1052 332"/></g></mask><g mask="url(#ink)"><path d="M64 -85Q97 -59 161 -59Q188 -59 225 -64Q260 -105 366.0 -256.5Q472 -408 528 -462Q532 -465 532.0 -470.5Q532 -476 529 -476L462 -436Q396 -396 300.0 -356.0Q204 -316 131 -316Q21 -316 21 -385Q21 -425 59 -482Q0 -485 0 -509Q0 -514 4.5 -519.0Q9 -524 12.0 -524.0Q15 -524 33.5 -517.5Q52 -511 80 -510Q148 -596 253.0 -664.0Q358 -732 437 -732Q482 -732 482 -709Q482 -680 420.0 -630.0Q358 -580 265.5 -536.5Q173 -493 99 -484Q77 -446 77 -417Q77 -354 185 -354Q246 -354 356.0 -402.5Q466 -451 578 -537Q733 -658 754 -681Q760 -690 766.5 -690.0Q773 -690 778.0 -685.0Q783 -680 783.0 -674.0Q783 -668 776 -664Q695 -599 615.0 -512.5Q535 -426 486.5 -361.5Q438 -297 371.5 -204.0Q305 -111 278 -75Q343 -92 402.0 -117.5Q461 -143 473 -157Q483 -157 483 -146Q483 -131 410.5 -99.5Q338 -68 256 -47Q158 74 83 74Q53 74 38.5 42.5Q24 11 24.0 -25.5Q24 -62 30.5 -84.5Q37 -107 45.5 -107.0Q54 -107 57.0 -104.0Q60 -101 61.5 -94.5Q63 -88 64 -85ZM387 -697Q335 -697 252.5 -639.5Q170 -582 119 -513Q209 -527 313.5 -588.5Q418 -650 418 -682Q418 -697 387 -697ZM102 25Q141 25 198 -34Q160 -28 118.0 -28.0Q76 -28 56 -48Q48 -47 48.0 -31.5Q48 -16 50.5 -5.5Q53 5 65.5 15.0Q78 25 102 25ZM667 -120Q661 -120 661.0 -124.5Q661 -129 668 -135Q701 -162 701 -184Q701 -198 676 -200Q631 -199 568.5 -135.0Q506 -71 506 -39Q506 -28 518.5 -28.0Q531 -28 552 -45Q571 -57 623 -105Q635 -117 646 -117Q660 -117 660 -104Q660 -99 657.0 -96.0Q654 -93 646.0 -83.5Q638 -74 632 -66Q614 -40 614 -32Q614 -12 630 -12Q651 -12 709.0 -50.5Q767 -89 815 -128L863 -166Q870 -171 876.0 -171.0Q882 -171 882 -164V-162Q805 -97 719.5 -40.0Q634 17 607 17Q575 17 575 -17Q575 -25 578.0 -32.0Q581 -39 581.0 -42.0Q581 -45 579 -46Q576 -46 540.5 -19.0Q505 8 478.5 8.0Q452 8 452.0 -20.0Q452 -48 489.5 -95.5Q527 -143 590.0 -182.0Q653 -221 713 -221Q727 -221 736.5 -214.0Q746 -207 746.0 -192.5Q746 -178 717.0 -149.0Q688 -120 667 -120ZM1092 -162H1115Q1022 -78 931 -66Q909 -34 879.5 -11.0Q850 12 830 12Q806 12 806.0 -16.0Q806 -44 831 -96Q787 -135 787 -183Q787 -209 805.0 -225.0Q823 -241 856.0 -241.0Q889 -241 909 -231Q1007 -383 1134 -552L1177 -609Q1187 -620 1197 -620Q1212 -620 1214 -605V-598Q1214 -596 1209 -589Q1012 -330 934 -215Q960 -189 960.0 -154.0Q960 -119 943 -85Q1011 -93 1092 -162ZM817 -181Q817 -151 844 -122Q863 -157 899 -214Q885 -222 868 -222Q817 -222 817 -181ZM867 -103Q891 -88 916 -85Q934 -117 934.0 -144.0Q934 -171 920 -193Q886 -143 867 -103ZM863 -32Q880 -32 904 -65Q880 -65 856 -78Q851 -61 851 -53Q851 -32 863 -32ZM1317 -166Q1324 -171 1330.0 -171.0Q1336 -171 1336 -164V-162Q1261 -102 1188.0 -49.5Q1115 3 1081 3Q1056 3 1056.0 -24.0Q1056 -51 1080.0 -78.0Q1104 -105 1127.5 -125.0Q1151 -145 1151.0 -151.5Q1151 -158 1143.5 -166.5Q1136 -175 1131 -178Q1114 -161 1057 -116L1053 -131Q1116 -181 1126 -198V-207Q1126 -232 1131.0 -241.0Q1136 -250 1155.0 -266.0Q1174 -282 1181.0 -282.0Q1188 -282 1193.5 -277.0Q1199 -272 1199.0 -267.0Q1199 -262 1195.5 -255.5Q1192 -249 1188.5 -244.5Q1185 -240 1179.0 -233.5Q1173 -227 1171.5 -224.5Q1170 -222 1168.5 -216.0Q1167 -210 1162.0 -206.0Q1157 -202 1157.0 -196.0Q1157 -190 1165.0 -169.5Q1173 -149 1173.0 -139.5Q1173 -130 1136.0 -94.5Q1099 -59 1099 -37Q1099 -25 1110 -25Q1124 -25 1162 -50L1174 -58Q1239 -103 1296 -149ZM1424.5 -302.0Q1434 -302 1439.5 -296.0Q1445 -290 1445.0 -279.0Q1445 -268 1430.0 -251.0Q1415 -234 1404.0 -234.0Q1393 -234 1388.0 -240.5Q1383 -247 1383.0 -255.5Q1383 -264 1399.0 -283.0Q1415 -302 1424.5 -302.0ZM1507 -167Q1515 -172 1519.5 -172.0Q1524 -172 1524 -166V-163Q1528 -163 1470.5 -119.0Q1413 -75 1347.5 -31.0Q1282 13 1265 13Q1236 13 1236 -11Q1236 -40 1286.0 -120.5Q1336 -201 1359 -201Q1376 -201 1376.0 -188.0Q1376 -175 1330.0 -117.0Q1284 -59 1284 -34Q1284 -20 1294.5 -20.0Q1305 -20 1347 -48Q1422 -98 1485 -149ZM1762 -166Q1769 -171 1775.0 -171.0Q1781 -171 1781 -164V-162Q1677 -76 1608.0 -33.0Q1539 10 1483 10Q1438 10 1438 -34Q1438 -99 1504.0 -167.5Q1570 -236 1615 -236Q1640 -236 1640 -208Q1635 -153 1482 -60V-50Q1482 -17 1516.5 -17.0Q1551 -17 1591 -40Q1669 -86 1737 -145ZM1589 -205Q1567 -205 1532.5 -168.0Q1498 -131 1486 -84Q1534 -113 1567.0 -145.5Q1600 -178 1600.0 -191.5Q1600 -205 1589 -205ZM2004 -166Q2011 -171 2017.0 -171.0Q2023 -171 2023 -164V-162Q1919 -76 1865 -42Q1795 11 1747 11Q1705 11 1705 -39Q1705 -106 1791.5 -237.5Q1878 -369 1986.0 -474.0Q2094 -579 2149 -579Q2174 -579 2174 -557Q2174 -502 2042.5 -375.5Q1911 -249 1784 -160Q1747 -89 1747.0 -52.0Q1747 -15 1773.0 -15.0Q1799 -15 1841 -45Q1912 -87 1979 -145ZM2124 -547Q2082 -547 1975.0 -426.0Q1868 -305 1798 -184Q1913 -266 2023.0 -384.5Q2133 -503 2133 -538Q2133 -547 2124 -547Z"/></g></svg>`;
const signature = name => {
  const sign = el("div", "", "sign");
  if (name !== "Gabriel") { sign.textContent = name; return sign; } // the drawing only spells this name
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
      await p.animate({ strokeDashoffset: [length, 0] }, { duration: 40 + length * 0.2, easing: "ease-in-out", fill: "backwards" }).finished;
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
    foot.append(el("h2", "Write to me."), ...(site.contact_intro || "").split("\n\n").map(t => el("p", t)),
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
