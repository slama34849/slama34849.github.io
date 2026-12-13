// Generic step-by-step algorithm animator.
// Markup expected inside the root element:
//   .algo-boxes   -- row of value boxes (filled in here)
//   .algo-ptrs    -- row of pointer labels, one per box (filled in here)
//   .algo-msg     -- the "Step X/N: ..." message line
//   .algo-extra   -- optional extra HTML (seen map, triplets, console output)
//   .algo-bar     -- holds buttons [data-act="back|next|play|reset"] and .algo-count
//
// `steps` is an array of plain objects:
//   {
//     values:    [..],              // current box values, left to right
//     pointers:  { i: 0, pos: null }, // label -> box index (or null to hide)
//     highlight: [0, 1],             // box indices to lift/highlight
//     message:   "text",             // shown as "Step n/total: text"
//     extra:     "<div>...</div>"    // optional HTML for .algo-extra
//   }
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.initAlgoSteps = function initAlgoSteps(root, steps) {
    const boxesEl = root.querySelector(".algo-boxes");
    const ptrEl = root.querySelector(".algo-ptrs");
    const msgEl = root.querySelector(".algo-msg");
    const extraEl = root.querySelector(".algo-extra");
    const countEl = root.querySelector(".algo-count");
    const backBtn = root.querySelector('[data-act="back"]');
    const nextBtn = root.querySelector('[data-act="next"]');
    const playBtn = root.querySelector('[data-act="play"]');
    const resetBtn = root.querySelector('[data-act="reset"]');

    let idx = 0;
    let timer = null;

    function render() {
      const s = steps[idx];

      boxesEl.innerHTML = s.values
        .map((v, i) => {
          const hi = s.highlight && s.highlight.includes(i) ? " hi" : "";
          return `<div class="algo-box${hi}">${v}</div>`;
        })
        .join("");

      const byIndex = {};
      Object.entries(s.pointers || {}).forEach(([label, i]) => {
        if (i === null || i === undefined || i < 0 || i >= s.values.length) return;
        (byIndex[i] = byIndex[i] || []).push(label);
      });
      ptrEl.innerHTML = s.values
        .map((_, i) => `<div class="algo-ptr">${(byIndex[i] || []).join(" ")}</div>`)
        .join("");

      msgEl.textContent = `Step ${idx + 1}/${steps.length}: ${s.message}`;
      if (extraEl) extraEl.innerHTML = s.extra || "";
      if (countEl) countEl.textContent = `${idx + 1} / ${steps.length}`;
      backBtn.disabled = idx === 0;
      nextBtn.disabled = idx === steps.length - 1;
      if (nextBtn.disabled) stop();
    }

    function go(to) {
      idx = Math.max(0, Math.min(steps.length - 1, to));
      render();
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      playBtn.textContent = "▶ Play";
    }

    function play() {
      if (timer) {
        stop();
        return;
      }
      if (idx === steps.length - 1) idx = 0;
      playBtn.textContent = "❚❚ Pause";
      render();
      timer = setInterval(() => {
        if (idx >= steps.length - 1) {
          stop();
          return;
        }
        idx++;
        render();
      }, 1300);
    }

    backBtn.addEventListener("click", () => {
      stop();
      go(idx - 1);
    });
    nextBtn.addEventListener("click", () => {
      stop();
      go(idx + 1);
    });
    resetBtn.addEventListener("click", () => {
      stop();
      go(0);
    });
    playBtn.addEventListener("click", () => {
      if (reduced) {
        go(idx + 1);
        return;
      }
      play();
    });

    render();
  };
})();
