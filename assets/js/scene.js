// Builds a service network (nodes, links, traffic) and slides it sideways as the page scrolls down.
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

  const layers = [
    { name: "far", speed: 0.5, cols: 17, rows: 5, size: 7 },
    { name: "near", speed: 1, cols: 11, rows: 3, size: 17 },
  ];

  const built = layers.map(({ name, speed, cols, rows, size }) => {
    const svg = add(root, "svg", { class: name, viewBox: `0 0 ${WIDTH} ${HEIGHT}` });
    const links = add(svg, "g", {});
    const nodes = add(svg, "g", {});
    const grid = [];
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
      add(links, "line", { ...line, class: "link" });
      if (random() < 0.3) {
        add(links, "line", { ...line, class: "traffic", pathLength: 100, style: `animation-delay:-${(random() * 4).toFixed(2)}s` });
      }
    };

    grid.forEach((column, c) => {
      column.forEach((node, r) => {
        if (c + 1 < cols) connect(node, grid[c + 1][Math.floor(random() * rows)]);
        if (r + 1 < rows && random() < 0.5) connect(node, column[r + 1]);
        const healthy = random() < 0.25;
        const g = add(nodes, "g", { class: healthy ? "node on" : "node" });
        add(g, "polygon", { points: hexagon(node.x, node.y, size * 1.5) });
        add(g, "circle", { cx: node.x, cy: node.y, r: size * 0.4, style: `animation-delay:-${(random() * 3).toFixed(2)}s` });
      });
    });
    return { svg, speed };
  });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    built.forEach(({ svg, speed }) => {
      const travel = Math.max(svg.getBoundingClientRect().width - window.innerWidth, 0);
      svg.style.transform = `translateX(${-progress * travel * speed}px)`;
    });
  };
  window.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update);
  update();
})();
