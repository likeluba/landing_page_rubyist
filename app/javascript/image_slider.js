function initImageSliders() {
  document.querySelectorAll("[data-image-slider]").forEach((slider) => {
    const viewport = slider.querySelector("[data-image-viewport]");
    const dotsWrap = slider.querySelector("[data-image-dots]");
    const img = slider.querySelector("img");
    if (!viewport || !dotsWrap || !img) return;

    let positions = [];
    let dots = [];

    function getPositions() {
      const w = viewport.clientWidth;
      const max = viewport.scrollWidth - w;
      if (max <= 0) return [0];
      const pages = Math.ceil(viewport.scrollWidth / w);
      const list = [];
      for (let i = 0; i < pages; i++) list.push(Math.min(i * w, max));
      return [...new Set(list)];
    }

    function nearestIndex() {
      let best = 0, bestDist = Infinity;
      positions.forEach((p, i) => {
        const d = Math.abs(viewport.scrollLeft - p);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }

    function updateActive() {
      const idx = nearestIndex();
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    }

    function build() {
      positions = getPositions();
      dotsWrap.innerHTML = "";
      dots = [];
      if (positions.length <= 1) {
        dotsWrap.classList.remove("is-visible");
        return;
      }
      dotsWrap.classList.add("is-visible");
      positions.forEach((pos) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "day__schedule-dot";
        dot.addEventListener("click", () => {
          viewport.scrollTo({ left: pos, behavior: "smooth" });
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
      updateActive();
    }

    viewport.addEventListener("scroll", updateActive);

    let timer;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(build, 100);
    });

    if (img.complete) build();
    else img.addEventListener("load", build);
  });
}

document.addEventListener("turbo:load", initImageSliders);