// Shared behaviour for every page.

// Highlight the current section in the nav.
(function markActiveNav() {
  const section = document.body.dataset.page;
  document.querySelectorAll(".nav-links a").forEach((a) => {
    if (a.dataset.page === section) a.classList.add("active");
  });
})();

// Fade elements in as they scroll into view.
(function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
})();

// Spotlight that follows the mouse on cards.
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

// Typing animation for the hero terminal (home page only).
(function typeTerminal() {
  const el = document.getElementById("terminal-body");
  if (!el) return;

  // Each line: [cssClass, text]. "p" = prompt + command, others are output.
  const lines = [
    ["cmd", "whoami"],
    ["o", "surya — software engineer · SRE · cloud"],
    ["cmd", "kubectl get skills -n surya"],
    ["o", "NAME          STATUS    AGE"],
    ["ok", "kubernetes    Running   learning-daily"],
    ["ok", "aws-eks       Running   hands-on"],
    ["ok", "linux         Running   always"],
    ["ok", "ci-cd         Running   automated"],
    ["w",  "new-projects  Pending   coming-soon"],
    ["cmd", "echo $STATUS"],
    ["c", "open to opportunities ✨"],
  ];

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cursor = '<span class="cursor"></span>';
  let html = "";

  const render = (extra = "") => (el.innerHTML = html + extra + cursor);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  if (reduced) {
    lines.forEach(([cls, text]) => {
      html += cls === "cmd"
        ? `<span class="p">$</span> <span class="c">${esc(text)}</span>\n`
        : `<span class="${cls}">${esc(text)}</span>\n`;
    });
    render();
    return;
  }

  let i = 0;
  const next = () => {
    if (i >= lines.length) return render();
    const [cls, text] = lines[i++];
    if (cls === "cmd") {
      let j = 0;
      const prefix = '<span class="p">$</span> <span class="c">';
      const tick = () => {
        render(prefix + esc(text.slice(0, j)) + "</span>");
        if (j++ < text.length) setTimeout(tick, 45 + Math.random() * 45);
        else {
          html += prefix + esc(text) + "</span>\n";
          setTimeout(next, 350);
        }
      };
      tick();
    } else {
      html += `<span class="${cls}">${esc(text)}</span>\n`;
      render();
      setTimeout(next, 120);
    }
  };
  setTimeout(next, 500);
})();

// Footer year.
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
