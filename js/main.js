(function () {
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");

  function setTheme(next) {
    root.dataset.theme = next;
    try {
      localStorage.setItem("kalyan-theme", next);
    } catch (_) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#0a0908" : "#f4efe6");
  }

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
