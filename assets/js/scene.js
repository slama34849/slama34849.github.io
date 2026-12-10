// Builds a space scene (stars, shooting star, service network with traffic) and slides it sideways as the page scrolls down.
(function networkBackground() {
  const root = document.querySelector(".network");
  if (!root) return;
  const NS = "http://www.w3.org/2000/svg";
  const WIDTH = 3200, HEIGHT = 900;

  // Seeded random numbers, so the layout is the same on every visit.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const add = (parent, tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    parent.append(el);
    return el;
  };
  const hexagon = (x, y, r) =>
    [0, 1, 2, 3, 4, 5].map((i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`;
    }).join(" ");

  // Background stars, with their own random numbers so the network layout stays put.
  const sky = add(root, "svg", { class: "stars", viewBox: `0 0 ${WIDTH} ${HEIGHT}` });
  for (let i = 0; i < 420; i++) {
    const star = add(sky, "circle", { cx: Math.random() * WIDTH, cy: Math.random() * HEIGHT, r: 0.6 + Math.random() ** 3 * 2.2 });
    if (i % 6 === 0) star.setAttribute("style", `animation: twinkle ${2 + Math.random() * 3}s ease-in-out -${Math.random() * 5}s infinite alternate`);
  }
  const meteor = document.createElement("div");
  meteor.className = "meteor";
  root.append(meteor);

  const layers = [
    { name: "far", speed: 0.5, cols: 17, rows: 5, size: 5.5 },
    { name: "near", speed: 1, cols: 11, rows: 3, size: 13.5 },
  ];

  const built = layers.map(({ name, speed, cols, rows, size }) => {
    const svg = add(root, "svg", { class: name, viewBox: `0 0 ${WIDTH} ${HEIGHT}` });
    const links = add(svg, "g", {});
    const nodes = add(svg, "g", {});
    const grid = [];
    const edges = [];
    for (let c = 0; c < cols; c++) {
      grid.push([]);
      for (let r = 0; r < rows; r++) {
        grid[c].push({
          x: ((c + 0.2 + random() * 0.6) * WIDTH) / cols,
          y: ((r + 0.2 + random() * 0.6) * HEIGHT) / rows,
        });
      }
    }

    const connect = (a, b) => {
      const line = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
      const edge = { el: add(links, "line", { ...line, class: "link" }), a, b };
      edges.push(edge);
      if (random() < 0.3) {
        edge.pulse = add(links, "line", { ...line, class: "traffic", pathLength: 100, style: `animation-delay:-${(random() * 4).toFixed(2)}s` });
      }
    };

    grid.forEach((column, c) => {
      column.forEach((node, r) => {
        if (c + 1 < cols) connect(node, grid[c + 1][Math.floor(random() * rows)]);
        if (r + 1 < rows && random() < 0.5) connect(node, column[r + 1]);
        const healthy = random() < 0.25;
        const g = add(nodes, "g", { class: healthy ? "node on" : "node" });
        node.el = g;
        add(g, "polygon", { points: hexagon(node.x, node.y, size * 1.5) });
        add(g, "circle", { cx: node.x, cy: node.y, r: size * 0.4, style: `animation-delay:-${(random() * 3).toFixed(2)}s` });
      });
    });
    return { svg, speed, nodes: grid.flat(), edges };
  });

  // Light up the nodes near the mouse, and the links between them.
  const REACH = 190;
  let mouse = null, queued = false;
  const highlight = () => {
    queued = false;
    built.forEach(({ svg, nodes, edges }) => {
      const m = svg.getScreenCTM();
      nodes.forEach((n) => {
        n.hot = !!mouse && Math.hypot(n.x * m.a + m.e - mouse.x, n.y * m.d + m.f - mouse.y) < REACH;
        n.el.classList.toggle("hot", n.hot);
      });
      edges.forEach(({ el, a, b }) => el.classList.toggle("hot", a.hot || b.hot));
    });
  };
  const queue = () => {
    if (!queued) requestAnimationFrame(highlight);
    queued = true;
  };
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mouse = { x: e.clientX, y: e.clientY };
    queue();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { mouse = null; queue(); });
  window.addEventListener("scroll", () => { if (mouse) queue(); }, { passive: true });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Incident and recovery: a node fails, traffic goes around it, then it heals.
  const near = built[built.length - 1];
  const breakNode = (node) => {
    const broken = near.edges.filter((e) => e.a === node || e.b === node);
    const neighbours = broken.map((e) => (e.a === node ? e.b : e.a));
    const detours = near.edges
      .filter((e) => !broken.includes(e) && (neighbours.includes(e.a) || neighbours.includes(e.b)))
      .map(({ a, b }) => {
        const line = add(near.svg.firstChild, "line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, pathLength: 100 });
        line.setAttribute("class", "traffic detour");
        return line;
      });
    const m = near.svg.getScreenCTM();
    const flip = node.x * m.a + m.e > window.innerWidth / 2;
    const label = add(near.svg, "text", { x: node.x + (flip ? -34 : 34), y: node.y + 6, "text-anchor": flip ? "end" : "start", class: "status-label" });
    const stage = (state, text) => {
      node.el.classList.remove("down", "healing", "healed");
      node.el.classList.add(state);
      label.setAttribute("class", `status-label ${state}`);
      label.textContent = text;
    };
    const mark = (on) => broken.forEach((e) => {
      e.el.classList.toggle("broken", on);
      if (e.pulse) e.pulse.style.display = on ? "none" : "";
    });

    stage("down", "pod down · rerouting");
    mark(true);
    setTimeout(() => stage("healing", "restarting"), 3000);
    setTimeout(() => {
      stage("healed", "recovered");
      mark(false);
      detours.forEach((line) => line.remove());
    }, 5000);
    setTimeout(() => {
      node.el.classList.remove("healed");
      label.remove();
    }, 7000);
  };

  // Choose a node that is on screen and off to one side, clear of the content.
  const strike = () => {
    if (document.hidden) return;
    const m = near.svg.getScreenCTM();
    const visible = near.nodes.filter((n) => {
      const x = (n.x * m.a + m.e) / window.innerWidth, y = n.y * m.d + m.f;
      return x > 0.03 && x < 0.97 && (x < 0.22 || x > 0.78) && y > 100 && y < window.innerHeight - 40;
    });
    if (visible.length) breakNode(visible[Math.floor(Math.random() * visible.length)]);
  };
  setTimeout(strike, 2500);
  setInterval(strike, 30000);
  const update = () => {
    [{ svg: sky, speed: 0.2 }, ...built].forEach(({ svg, speed }) => {
      const travel = Math.max(svg.getBoundingClientRect().width - window.innerWidth, 0);
      svg.style.transform = `translateX(${-Math.min(window.scrollY * 0.7, travel) * speed}px)`;
    });
  };
  window.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update);
  update();
})();
