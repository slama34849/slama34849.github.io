// Animated architecture diagrams and copy buttons for the notes pages.
// A diagram is <figure class="flow"> holding a JSON spec: nodes, groups and steps.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const add = (parent, tag, attrs = {}, text) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  };
  const html = (parent, tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  };

  document.querySelectorAll("figure.flow").forEach((fig, n) => {
    const spec = JSON.parse(fig.querySelector("script").textContent);
    const scroll = html(fig, "div", "flow-scroll");
    const svg = add(scroll, "svg", { viewBox: `0 0 ${spec.w} ${spec.h}`, role: "img", "aria-label": fig.dataset.label });
    const marker = add(add(svg, "defs"), "marker", { id: `tip${n}`, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
    add(marker, "path", { d: "M0 0 10 5 0 10z", class: "tip" });

    (spec.groups || []).forEach((g) => {
      add(svg, "rect", { x: g.x, y: g.y, width: g.w, height: g.h, rx: 12, class: "group" });
      add(svg, "text", { x: g.x + 12, y: g.y + 20, class: "group-label" }, g.label);
    });

    const edgeLayer = add(svg, "g");
    const nodes = {};
    spec.nodes.forEach((d) => {
      const w = d.w || 140, h = d.h || 52;
      const g = add(svg, "g", { class: "node" });
      add(g, "rect", { x: d.x - w / 2, y: d.y - h / 2, width: w, height: h, rx: 10 });
      add(g, "text", { x: d.x, y: d.sub ? d.y - 3 : d.y + 5, class: "name" }, d.label);
      const sub = add(g, "text", { x: d.x, y: d.y + 15, class: "sub" }, d.sub || "");
      nodes[d.id] = { ...d, w, h, g, subEl: sub };
    });

    // Point where the line from node a to node b leaves a's box.
    const border = (a, b) => {
      const dx = b.x - a.x, dy = b.y - a.y;
      const t = Math.min((a.w / 2 + 4) / Math.abs(dx || 1e-6), (a.h / 2 + 4) / Math.abs(dy || 1e-6));
      return [a.x + dx * t, a.y + dy * t];
    };
    const edges = {};
    spec.steps.forEach((s) => (s.go || []).forEach(([from, to]) => {
      const key = `${from}>${to}`;
      if (edges[key]) return;
      const [x1, y1] = border(nodes[from], nodes[to]);
      const [x2, y2] = border(nodes[to], nodes[from]);
      edges[key] = { from, to, x1, y1, x2, y2, line: add(edgeLayer, "line", { x1, y1, x2, y2, class: "edge" }) };
    }));
    const packets = add(svg, "g");

    const bar = html(fig, "div", "flow-bar");
    const prev = html(bar, "button", "", "‹ Prev");
    const play = html(bar, "button", "play");
    const next = html(bar, "button", "", "Next ›");
    const count = html(bar, "span", "flow-count");
    const caption = html(fig, "p", "flow-caption");
    caption.setAttribute("aria-live", "polite");
    const list = html(html(fig, "details"), "ol", "flow-steps");
    list.before(Object.assign(document.createElement("summary"), { textContent: "All steps" }));
    spec.steps.forEach((s) => html(list, "li", "", s.text));
    [prev, play, next].forEach((b) => (b.type = "button"));

    let step = 0, playing = !reduced, visible = false, elapsed = 0, last = 0, moving = [];

    // Node states and sub-labels add up from the first step to the current one.
    const show = (i) => {
      step = (i + spec.steps.length) % spec.steps.length;
      elapsed = 0;
      const state = {}, subs = {};
      spec.nodes.forEach((d) => { state[d.id] = d.state || ""; subs[d.id] = d.sub || ""; });
      spec.steps.slice(0, step + 1).forEach((s) => { Object.assign(state, s.set); Object.assign(subs, s.sub); });
      const now = spec.steps[step];
      const active = new Set((now.go || []).flat().concat(now.focus || []));
      Object.entries(nodes).forEach(([id, node]) => {
        node.g.setAttribute("class", `node ${state[id]}${active.has(id) ? " active" : ""}`);
        node.subEl.textContent = subs[id];
      });
      const live = new Set((now.go || []).map((p) => p.join(">")));
      Object.entries(edges).forEach(([key, e]) => {
        const gone = state[e.from] === "hide" || state[e.to] === "hide";
        const on = live.has(key);
        e.line.setAttribute("class", `edge${on ? " on" : ""}${gone ? " hide" : ""}`);
        if (on) e.line.setAttribute("marker-end", `url(#tip${n})`);
        else e.line.removeAttribute("marker-end");
      });
      packets.replaceChildren();
      moving = [...live].map((key) => {
        const e = edges[key];
        return { e, dot: add(packets, "circle", { r: 6, class: "packet", cx: reduced ? e.x2 : e.x1, cy: reduced ? e.y2 : e.y1 }) };
      });
      count.textContent = `Step ${step + 1} / ${spec.steps.length}`;
      caption.textContent = now.text;
      [...list.children].forEach((li, j) => li.classList.toggle("current", j === step));
    };

    const frame = (t) => {
      const dt = last ? Math.min(t - last, 100) : 0;
      last = t;
      if (!visible) return;
      if (!reduced) {
        elapsed += dt;
        const p = (elapsed % 1400) / 1400;
        moving.forEach(({ e, dot }) => {
          dot.setAttribute("cx", e.x1 + (e.x2 - e.x1) * p);
          dot.setAttribute("cy", e.y1 + (e.y2 - e.y1) * p);
        });
        if (playing && elapsed > 3600) show(step + 1);
      }
      requestAnimationFrame(frame);
    };

    const sync = () => (play.textContent = playing ? "❚❚ Pause" : "▶ Play");
    const jump = (i) => { playing = false; sync(); show(i); };
    prev.onclick = () => jump(step - 1);
    next.onclick = () => jump(step + 1);
    play.onclick = () => { playing = !playing; if (playing && reduced) show(step + 1); sync(); };
    if (reduced) play.hidden = true;
    sync();
    show(0);

    new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) { last = 0; requestAnimationFrame(frame); }
    }).observe(fig);
  });

  document.querySelectorAll(".code").forEach((box) => {
    const button = html(box, "button", "copy", "copy");
    button.type = "button";
    button.onclick = () =>
      navigator.clipboard.writeText(box.querySelector("code").textContent).then(() => {
        button.textContent = "copied";
        setTimeout(() => (button.textContent = "copy"), 1500);
      });
  });
})();
