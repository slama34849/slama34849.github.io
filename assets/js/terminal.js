// Interactive terminal on the home page.
// Plays a short intro, then gives the visitor a working prompt.
// To add a command, add an entry to COMMANDS below.

(function terminal() {
  const body = document.getElementById("terminal-body");
  if (!body) return;

  // ---------- Content ----------
  const LINKS = {
    github: "https://github.com/slama34849",
    linkedin: "https://www.linkedin.com/in/suryarajlama/",
    email: "mailto:suryarajlama@gmail.com",
  };

  const PAGES = { projects: "projects/", notes: "notes/", resume: "resume/" };

  const FILES = {
    "about.txt": [
      "Cloud & DevOps engineer with 9+ years in IT.",
      "I design secure AWS platforms, run Kubernetes in production,",
      "and automate everything with infrastructure as code.",
    ],
    "skills.txt": [
      "cloud       AWS: EC2 S3 VPC IAM Lambda EKS ECS RDS DynamoDB SQS EventBridge",
      "k8s         Kubernetes, EKS, Helm, Argo CD, Docker, OpenShift, Ingress, Pod Identity, HPA, RBAC",
      "iac/ci-cd   Terraform, CloudFormation, Ansible, GitHub Actions, Jenkins, Shell, Python",
      "observe     OpenTelemetry, Prometheus, Grafana, Splunk, CloudWatch",
      "security    GuardDuty, AWS Config, KMS, Secrets Manager, IAM",
      "code        Python, FastAPI, React, Bash, SQL",
      "ai          RAG, MCP, LangChain, LangSmith, LLM APIs",
    ],
    "experience.txt": [
      "2023-now   Software Engineering Advisor     The Cigna Group",
      "2022-2023  Cloud Infrastructure Architect   AWS",
      "2021-2022  Site Reliability & Automation    IBM",
      "2018-2021  Design Engineer III              ADP",
      "2017-2018  IT Specialist                    Johns Hopkins University",
    ],
    "certs.txt": [
      "✔ AWS Certified Security – Specialty            2024",
      "✔ AWS Solutions Architect – Professional        2022",
      "✔ AWS Solutions Architect – Associate           2021",
      "✔ CKA: Certified Kubernetes Administrator       2021",
      "✔ HashiCorp Terraform Associate                 2021",
    ],
    "contact.txt": null, // rendered with links, see contact()
  };

  const DIRS = ["projects/", "notes/", "resume/"];

  // ---------- Helpers ----------
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const out = document.createElement("div");
  const line = document.createElement("div");
  line.className = "term-input-line";
  line.innerHTML = '<span class="p">surya@cluster:~$</span>';
  const input = document.createElement("input");
  input.className = "term-input";
  input.setAttribute("aria-label", "Terminal input. Type help for commands.");
  input.autocomplete = "off";
  input.autocapitalize = "off";
  input.spellcheck = false;
  line.appendChild(input);

  body.innerHTML = "";
  body.appendChild(out);

  const print = (html, cls = "o") => {
    const d = document.createElement("div");
    d.className = cls;
    d.innerHTML = html;
    out.appendChild(d);
    body.scrollTop = body.scrollHeight;
  };
  const printLines = (arr, cls = "o") => arr.forEach((l) => print(esc(l), cls));
  const echoCmd = (cmd) =>
    print(`<span class="p">surya@cluster:~$</span> <span class="c">${esc(cmd)}</span>`, "");
  const link = (href, text) => `<a href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(text)}</a>`;

  const go = (path, label) => {
    print(`opening ${esc(label)}…`, "ok");
    setTimeout(() => (window.location.href = path), 450);
  };

  const contact = () => {
    print(`email     ${link(LINKS.email, "suryarajlama@gmail.com")}`);
    print(`linkedin  ${link(LINKS.linkedin, "linkedin.com/in/suryarajlama")}`);
    print(`github    ${link(LINKS.github, "github.com/slama34849")}`);
  };

  // ---------- Commands ----------
  const COMMANDS = {
    help: {
      desc: "list commands",
      run: () => {
        Object.entries(COMMANDS)
          .filter(([, c]) => c.desc)
          .forEach(([name, c]) => print(`<span class="c">${name.padEnd(10)}</span> ${esc(c.desc)}`));
        print("tip: ↑/↓ for history, Tab to autocomplete", "o dim");
      },
    },
    whoami: { desc: "who is this guy", run: () => print("surya raj lama — cloud · devops · sre") },
    ls: {
      desc: "list files",
      run: () => print(
        DIRS.map((d) => `<span class="c">${d}</span>`).join("  ") + "  " +
        Object.keys(FILES).join("  ") + "  resume.pdf"
      ),
    },
    cat: {
      desc: "read a file, e.g. cat skills.txt",
      run: (args) => {
        const f = (args[0] || "").replace(/^\.\//, "");
        if (!f) return print("usage: cat &lt;file&gt;   (try: ls)", "w");
        if (f === "contact.txt") return contact();
        if (f === "resume.pdf") {
          print("that's binary, friend. here's a download instead:", "w");
          return print(link("resume/surya-resume.pdf", "resume.pdf ↓"));
        }
        if (FILES[f]) return printLines(FILES[f]);
        if (DIRS.includes(f.replace(/\/?$/, "/"))) return print(`cat: ${esc(f)}: Is a directory`, "err");
        print(`cat: ${esc(f)}: No such file or directory`, "err");
      },
    },
    cd: {
      desc: "go to a page: cd projects | notes | resume",
      run: (args) => {
        const d = (args[0] || "~").replace(/\/$/, "").replace(/^\.\//, "");
        if (d === "~" || d === "." || d === "..") return print("you're already home 🏠");
        if (PAGES[d]) return go(PAGES[d], d + "/");
        print(`cd: ${esc(d)}: No such file or directory`, "err");
      },
    },
    about: { desc: "short bio", run: () => printLines(FILES["about.txt"]) },
    skills: { desc: "what I work with", run: () => printLines(FILES["skills.txt"]) },
    experience: { desc: "where I've worked", run: () => printLines(FILES["experience.txt"]) },
    certs: { desc: "certifications", run: () => printLines(FILES["certs.txt"], "ok") },
    contact: { desc: "how to reach me", run: contact },
    resume: {
      desc: "download my resume",
      run: () => {
        print(`downloading… ${link("resume/surya-resume.pdf", "resume.pdf")}`, "ok");
        const a = document.createElement("a");
        a.href = "resume/surya-resume.pdf";
        a.download = "Surya-Raj-Lama-Resume.pdf";
        a.click();
      },
    },
    open: {
      desc: "open github | linkedin | email",
      run: (args) => {
        const t = args[0];
        if (!LINKS[t]) return print("usage: open github | linkedin | email", "w");
        print(`opening ${esc(t)}…`, "ok");
        window.open(LINKS[t], t === "email" ? "_self" : "_blank", "noopener");
      },
    },
    kubectl: {
      desc: "try: kubectl get pods",
      run: (args) => {
        const [verb, res] = args;
        if (verb !== "get") return print(`error: unknown command "${esc(verb || "")}" — try: kubectl get pods`, "err");
        if (res === "pods" || res === "po") {
          print("NAME                      READY   STATUS    RESTARTS   AGE");
          print("portfolio-web-7d9f-x2k   1/1     Running   0          9y", "ok");
          print("resume-api-5c6b-m8q      1/1     Running   0          9y", "ok");
          print("side-projects-0          0/1     Pending   0          1d", "w");
          return;
        }
        if (res === "skills") {
          print("NAME          STATUS    AGE");
          [["aws", "9y"], ["kubernetes", "cka"], ["terraform", "iac-sme"], ["argo-cd", "gitops"]]
            .forEach(([n, a]) => print(`${n.padEnd(13)} Running   ${a}`, "ok"));
          return;
        }
        if (res === "nodes" || res === "no") {
          print("NAME           STATUS   ROLES           VERSION");
          print("surya-brain    Ready    control-plane   v9.0", "ok");
          print("coffee-node    Ready    worker          v∞", "ok");
          return;
        }
        print(`error: the server doesn't have a resource type "${esc(res || "")}" — try pods, nodes or skills`, "err");
      },
    },
    terraform: {
      run: (args) => {
        if (args[0] === "plan") {
          print("+ resource \"career\" \"next_role\" {", "ok");
          print("+   team     = \"yours?\"", "ok");
          print("+   engineer = \"surya\"", "ok");
          print("+ }", "ok");
          return print("Plan: 1 to add, 0 to change, 0 to destroy.");
        }
        if (args[0] === "apply") return print("Apply requires approval. Send it via: contact", "w");
        print("usage: terraform plan | apply", "w");
      },
    },
    echo: { run: (args) => print(esc(args.join(" ").replace(/\$STATUS/g, "open to opportunities ✨"))) },
    date: { run: () => print(esc(new Date().toString())) },
    history: { desc: "past commands", run: () => hist.forEach((h, i) => print(`${String(i + 1).padStart(4)}  ${esc(h)}`)) },
    clear: { desc: "clear the screen", run: () => (out.innerHTML = "") },
    sudo: { run: () => print("surya is not in the sudoers file. This incident will be reported. 🚨", "err") },
    rm: { run: () => print("nice try. production is protected by change management 😄", "w") },
    exit: { run: () => print("there is no exit. try: cd projects", "w") },
    pwd: { run: () => print("/home/surya") },
  };

  const run = (raw) => {
    const cmd = raw.trim();
    echoCmd(cmd);
    if (!cmd) return;
    hist.push(cmd);
    histIdx = hist.length;
    const [name, ...args] = cmd.split(/\s+/);
    const key = name.toLowerCase();
    const c = Object.prototype.hasOwnProperty.call(COMMANDS, key) ? COMMANDS[key] : null;
    if (c) c.run(args);
    else print(`command not found: ${esc(name)} — type <span class="c">help</span>`, "err");
  };

  // ---------- Input handling ----------
  const hist = [];
  let histIdx = 0;

  const complete = () => {
    const v = input.value;
    const parts = v.split(/\s+/);
    let options;
    if (parts.length <= 1) {
      options = Object.keys(COMMANDS).filter((c) => c.startsWith(parts[0]));
    } else {
      const pool = parts[0] === "cd" ? DIRS : parts[0] === "open" ? Object.keys(LINKS)
        : parts[0] === "kubectl" ? (parts.length === 2 ? ["get"] : ["pods", "nodes", "skills"])
        : [...Object.keys(FILES), "resume.pdf"];
      options = pool.filter((o) => o.startsWith(parts[parts.length - 1]));
    }
    if (options.length === 1) {
      parts[parts.length - 1] = options[0];
      input.value = parts.join(" ") + (options[0].endsWith("/") ? "" : " ");
    } else if (options.length > 1) {
      echoCmd(v);
      print(options.join("  "));
    }
  };

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      run(input.value);
      input.value = "";
    } else if (e.key === "ArrowUp") {
      if (histIdx > 0) input.value = hist[--histIdx];
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      histIdx = Math.min(hist.length, histIdx + 1);
      input.value = hist[histIdx] || "";
      e.preventDefault();
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      out.innerHTML = "";
    }
  });

  // Click anywhere in the terminal to type (but don't steal text selection or link clicks).
  document.querySelector(".terminal").addEventListener("click", (e) => {
    if (e.target.closest("a") || window.getSelection().toString()) return;
    input.focus({ preventScroll: true });
  });

  // ---------- Intro ----------
  const intro = [
    ["cmd", "whoami"],
    ["o", "surya raj lama — cloud · devops · sre"],
    ["cmd", "kubectl get skills"],
  ];

  const finishIntro = () => {
    COMMANDS.kubectl.run(["get", "skills"]);
    print(`type <span class="c">help</span> to explore, or try <span class="c">cd resume</span>`, "o dim");
    body.appendChild(line);
  };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    intro.forEach(([cls, t]) => (cls === "cmd" ? echoCmd(t) : print(esc(t), cls)));
    return finishIntro();
  }

  let i = 0;
  const next = () => {
    if (i >= intro.length) return finishIntro();
    const [cls, text] = intro[i++];
    if (cls !== "cmd") {
      print(esc(text), cls);
      return setTimeout(next, 150);
    }
    const row = document.createElement("div");
    out.appendChild(row);
    let j = 0;
    const tick = () => {
      row.innerHTML = `<span class="p">surya@cluster:~$</span> <span class="c">${esc(text.slice(0, j))}</span><span class="cursor"></span>`;
      if (j++ < text.length) setTimeout(tick, 45 + Math.random() * 45);
      else {
        row.querySelector(".cursor").remove();
        setTimeout(next, 300);
      }
    };
    tick();
  };
  setTimeout(next, 500);
})();
