(function () {
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");

  function syncThemeButton() {
    if (!themeBtn) return;
    const isDark = root.dataset.theme !== "light";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  }

  function setTheme(next) {
    root.dataset.theme = next;
    try {
      localStorage.setItem("kalyan-theme", next);
    } catch (_) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#0a0908" : "#f4efe6");
    syncThemeButton();
  }

  syncThemeButton();

  // Cloudflare Pages can supply the featured list from Neon; static mirrors keep
  // their original HTML links when the Pages Function is not present.
  fetch("/api/links", { headers: { Accept: "application/json" } })
    .then((response) => response.ok ? response.json() : null)
    .then((data) => {
      if (!Array.isArray(data?.links)) return;
      const list = document.querySelector(".links ul");
      if (!list) return;
      const items = data.links.map((link) => {
        const li = document.createElement("li");
        li.className = "reveal is-in";
        const anchor = document.createElement("a");
        anchor.className = "link-card";
        anchor.href = link.href;
        anchor.target = "_blank";
        anchor.rel = "noreferrer noopener";
        const copy = document.createElement("span");
        copy.className = "link-copy";
        const title = document.createElement("span");
        title.className = "link-title";
        title.textContent = link.title;
        const detail = document.createElement("span");
        detail.className = "link-detail";
        detail.textContent = link.detail || "";
        const arrow = document.createElement("span");
        arrow.className = "link-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↗";
        copy.append(title, detail);
        anchor.append(copy, arrow);
        li.append(anchor);
        return li;
      });
      list.replaceChildren(...items);
    })
    .catch(() => {});

  themeBtn?.addEventListener("click", () => {
    const current = root.dataset.theme === "light" ? "light" : "dark";
    setTheme(current === "dark" ? "light" : "dark");
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nodes = Array.from(document.querySelectorAll(".reveal"));

  if (reduceMotion || typeof anime === "undefined") {
    nodes.forEach((el) => el.classList.add("is-in"));
    return;
  }

  nodes.forEach((el) => {
    const delay = Number(el.dataset.delay || 0);
    anime({
      targets: el,
      opacity: [0, 1],
      translateY: [18, 0],
      scale: [0.985, 1],
      filter: ["blur(6px)", "blur(0px)"],
      duration: 720,
      delay,
      easing: "cubicBezier(0.16, 1, 0.3, 1)",
      complete: () => {
        el.classList.add("is-in");
        el.style.filter = "";
        el.style.transform = "";
        el.style.opacity = "";
      },
    });
  });

  // Soft ambient drift on glows
  anime({
    targets: ".glow-a",
    scale: [1, 1.08],
    opacity: [0.85, 1],
    duration: 5000,
    direction: "alternate",
    loop: true,
    easing: "easeInOutSine",
  });

  anime({
    targets: ".glow-b",
    scale: [1, 1.12],
    translateX: [0, -20],
    duration: 6500,
    direction: "alternate",
    loop: true,
    easing: "easeInOutSine",
  });
})();
