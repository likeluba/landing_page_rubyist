import Splide from "@splidejs/splide";

let sliders = [];

document.addEventListener("turbo:load", () => {
  const videos = document.querySelector(".videos-slider");
  if (videos && !videos.classList.contains("is-initialized")) {
    sliders.push(
      new Splide(videos, {
        type: "loop",
        focus: "center",
        trimSpace: false,
        arrows: false,
        pagination: true,
        drag: true,
        speed: 700,
        perMove: 1,
        gap: "14px",
        fixedWidth: "300px",
      }).mount()
    );

    const mobile = window.matchMedia("(max-width: 767px)");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) =>
          entry.target.classList.toggle(
            "is-almost-visible",
            mobile.matches && entry.intersectionRatio >= 0.8
          )
        ),
      { threshold: [0.8, 0.9] }
    );
    videos.querySelectorAll(".splide__slide").forEach((s) => observer.observe(s));
  }

  const reviews = document.querySelector(".testimonials-slider");
  if (reviews && !reviews.classList.contains("is-initialized")) {
    sliders.push(
      new Splide(reviews, {
        type: "loop",
        arrows: true,
        pagination: false,
        drag: true,
        gap: "18px",
        autoWidth: true,
        perMove: 1,
        speed: 700,
        omitEnd: true,
        padding: { right: "70px" },
        classes: {
          arrows: "splide__arrows reviews__arrows",
          arrow: "splide__arrow reviews__arrow",
          prev: "splide__arrow--prev reviews__arrow reviews__arrows-prev",
          next: "splide__arrow--next reviews__arrow reviews__arrows-next",
        },
        breakpoints: {
          1199: { gap: "16px", padding: { right: "40px" } },
          991: { gap: "14px", padding: { right: "28px" } },
          767: { gap: "12px", pagination: true, padding: { right: "20px" } },
          575: { gap: "10px", padding: { right: "16px" } },
        },
      }).mount()
    );
  }
});

document.addEventListener("turbo:before-cache", () => {
  sliders.forEach((s) => s.destroy(true));
  sliders = [];
  closeModal();
});

function closeModal() {
  const modal = document.getElementById("modal-video");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-lock");
  const frame = modal.querySelector("iframe");
  if (frame) frame.src = "";
}

document.addEventListener("click", (e) => {
  const card = e.target.closest("[data-youtube-id]");
  const modal = document.getElementById("modal-video");
  if (!modal) return;

  if (card) {
    e.preventDefault();
    modal.querySelector("iframe").src =
      `https://www.youtube.com/embed/${card.dataset.youtubeId}?autoplay=1&rel=0&playsinline=1`;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-lock");
  } else if (e.target.closest("#modal-video [data-modal-close]")) {
    closeModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

/*--------------------------------modal-request---------*/
document.addEventListener("click", (e) => {
  const opener = e.target.closest("[data-modal-open]");
  if (opener) {
    e.preventDefault();
    const modal = document.getElementById(opener.dataset.modalOpen);
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-lock");
    return;
  }

  if (e.target.closest("#modal-request [data-modal-close]")) {
    const modal = document.getElementById("modal-request");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-lock");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const modal = document.getElementById("modal-request");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-lock");
});

/*-----------------------marquee------------*/
document.querySelectorAll(".marquee").forEach((marquee) => {
  const track = marquee.querySelector(".marquee__track");
  if (!track) return;

  let offset = 0;
  let groupWidth = 0;
  let last = 0;
  let raf = null;
  let resizeTimer = null;

  function makeItem(text) {
    const item = document.createElement("div");
    item.className = "marquee__item";
    const words = `${text} ${text}`.split(" ");
    item.innerHTML = `
      <div class="marquee__line">
        ${words.map((w, k) => `<span class="${k % 2 ? "marquee__stroke" : ""}">${w}</span>`).join(" ")}
      </div>`;
    return item;
  }

  function build() {
    track.innerHTML = "";
    track.style.transform = "translate3d(0, 0, 0)";
    offset = 0;

    const group = document.createElement("div");
    group.className = "marquee__group";
    group.style.display = "flex";
    group.style.alignItems = "center";
    track.appendChild(group); // спочатку в DOM, інакше offsetWidth = 0

    let guard = 0;
    while (
      (group.offsetWidth < window.innerWidth * 1.5 || group.children.length < 4) &&
      guard++ < 50
    ) {
      group.appendChild(makeItem("smart kids school"));
    }

    groupWidth = group.offsetWidth;
    if (!groupWidth) return; // прихований блок: нічого не анімуємо
    track.appendChild(group.cloneNode(true));
  }

  function step(now) {
    if (!groupWidth) return; // нічого крутити
    last ||= now;
    const dt = (now - last) / 1000;
    last = now;
    offset -= 120 * dt;
    if (Math.abs(offset) >= groupWidth) offset += groupWidth;
    track.style.transform = `translate3d(${offset}px, 0, 0)`;
    raf = requestAnimationFrame(step);
  }

  function restart() {
    cancelAnimationFrame(raf);
    last = 0;
    build();
    step(0);
  }

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(restart, 150);
  });

  restart();
});