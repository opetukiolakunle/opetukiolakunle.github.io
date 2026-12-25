// A shared doodle wall. A Google Apps Script (see doodle-wall.gs) stores the drawings in a Google Sheet.
// Paste its web app address between the quotes to switch sharing on.
const NOTE_URL = "";
(() => {
  const root = document.getElementById("wall");
  if (!root) return;
  // Kept off the live site until it is connected. The private preview (window.DATA) still shows it.
  if (!NOTE_URL && !window.DATA) { root.remove(); return; }
  const canvas = root.querySelector("canvas"), ctx = canvas.getContext("2d");
  const zoomLabel = root.querySelector("[data-zoom]"), note = root.querySelector(".wall-note");
  let shared = [], mine = [], live = null, color = "#292929", width = 3, moving = false;
  let view = { x: 0, y: 0, k: 1 };
  const fingers = new Map();

  const size = () => {
    const r = canvas.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    canvas.width = r.width * d; canvas.height = r.height * d; draw();
  };
  const draw = () => {
    const d = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(d * view.k, 0, 0, d * view.k, d * view.x, d * view.y);
    ctx.lineCap = ctx.lineJoin = "round";
    [...shared, ...mine, live].filter(Boolean).forEach(s => {
      ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.beginPath();
      s.p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      if (s.p.length === 1) ctx.lineTo(s.p[0][0] + .1, s.p[0][1]);
      ctx.stroke();
    });
    zoomLabel.textContent = Math.round(view.k * 100) + "%";
  };
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const world = ([x, y]) => [Math.round((x - view.x) / view.k), Math.round((y - view.y) / view.k)];
  const zoom = (k, [cx, cy]) => {
    k = Math.min(3, Math.max(.3, k));
    view = { x: cx - (cx - view.x) * k / view.k, y: cy - (cy - view.y) * k / view.k, k };
  };

  canvas.addEventListener("pointerdown", e => {
    canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, local(e));
    live = fingers.size === 1 && !moving ? { c: color, w: width, p: [world(local(e))] } : null;
    draw();
  });
  canvas.addEventListener("pointermove", e => {
    if (!fingers.has(e.pointerId)) return;
    const before = [...fingers.values()], old = fingers.get(e.pointerId), now = local(e);
    fingers.set(e.pointerId, now);
    const after = [...fingers.values()];
    if (after.length === 2) {
      const mid = a => [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
      const gap = a => Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 1;
      view.x += mid(after)[0] - mid(before)[0]; view.y += mid(after)[1] - mid(before)[1];
      zoom(view.k * gap(after) / gap(before), mid(after));
    } else if (moving) { view.x += now[0] - old[0]; view.y += now[1] - old[1]; }
    else if (live) live.p.push(world(now));
    draw();
  });
  const lift = e => { fingers.delete(e.pointerId); if (live) mine.push(live); live = null; draw(); };
  canvas.addEventListener("pointerup", lift);
  canvas.addEventListener("pointercancel", lift);

  const centre = () => [canvas.clientWidth / 2, canvas.clientHeight / 2];
  root.addEventListener("click", async e => {
    const b = e.target.closest("button");
    if (!b) return;
    const act = b.dataset.act;
    if (b.dataset.color) {
      color = b.dataset.color; moving = false;
      root.querySelectorAll("[data-color]").forEach(x => x.setAttribute("aria-pressed", x === b));
    }
    if (act === "width") { width = width === 3 ? 9 : 3; b.textContent = width === 3 ? "Thin" : "Thick"; }
    if (act === "move") moving = !moving;
    if (act === "undo") mine.pop();
    if (act === "clear") mine = [];
    if (act === "in") zoom(view.k * 1.25, centre());
    if (act === "out") zoom(view.k / 1.25, centre());
    if (act === "fit") view = { x: 0, y: 0, k: 1 };
    root.querySelector('[data-act="move"]').setAttribute("aria-pressed", moving);
    if (act === "leave") await leave(b);
    draw();
  });

  // A picture of everything drawn, however far the visitor moved around.
  function picture() {
    const pts = mine.flatMap(s => s.p), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), pad = 30;
    const left = Math.min(...xs) - pad, top = Math.min(...ys) - pad;
    const w = Math.max(...xs) + pad - left, h = Math.max(...ys) + pad - top, k = Math.min(1, 1200 / Math.max(w, h));
    const out = Object.assign(document.createElement("canvas"), { width: Math.ceil(w * k), height: Math.ceil(h * k) });
    const c = out.getContext("2d");
    c.fillStyle = "#FDFCFA"; c.fillRect(0, 0, out.width, out.height);
    c.scale(k, k); c.translate(-left, -top); c.lineCap = c.lineJoin = "round";
    mine.forEach(s => {
      c.strokeStyle = s.c; c.lineWidth = s.w; c.beginPath();
      s.p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
      if (s.p.length === 1) c.lineTo(s.p[0][0] + .1, s.p[0][1]);
      c.stroke();
    });
    return out.toDataURL("image/png");
  }

  async function leave(button) {
    if (!mine.length) { note.textContent = "Draw something first."; return; }
    if (!NOTE_URL) { note.textContent = "The wall isn’t connected yet, so this stays on your screen only."; return; }
    button.disabled = true;
    try {
      const r = await fetch(NOTE_URL, { method: "POST", body: JSON.stringify({ strokes: mine, image: picture() }) });
      if ((await r.text()) !== "ok") throw 0;
      shared.push(...mine); mine = []; draw();
      note.textContent = "It’s on the wall. Thank you.";
    } catch { note.textContent = "That didn’t send. Please try again."; }
    button.disabled = false;
  }

  new ResizeObserver(size).observe(canvas);
  if (NOTE_URL) fetch(NOTE_URL).then(r => r.json()).then(all => { shared = all.concat(shared); draw(); }).catch(() => {});
})();
