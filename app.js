// =========================================================
// JeysonPlay — Game-Themed Horizontal Carousel & Particles
// =========================================================

const THEME_PARTICLES = {
  jeyson: ["#a855f7", "#38bdf8", "#f97316"],
  youtube: ["#ff2a4b", "#ff7a59", "#fca5a5"],
  tiktok: ["#00f2ea", "#ff0055", "#f8fafc"],
  instagram: ["#e879f9", "#fb923c", "#f472b6"],
  whatsapp: ["#22c55e", "#6ee7b7", "#bbf7d0"],
  x: ["#f8fafc", "#94a3b8", "#cbd5e1"],
  tip: ["#38bdf8", "#60a5fa", "#bae6fd"]
};

let activeTheme = "jeyson";

document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initCarousel();
  initCopyButtons();
  initShareButton();
  initBackTop();
  initParticleCanvas();
});

function initYear() {
  const el = document.getElementById("currentYear");
  if (el) el.textContent = String(new Date().getFullYear());
}

function initCarousel() {
  const track = document.getElementById("stageTrack");
  const slides = Array.from(document.querySelectorAll(".stage-slide"));
  const rosterBtns = Array.from(document.querySelectorAll(".roster-item"));
  const prevBtn = document.getElementById("prevSlideBtn");
  const nextBtn = document.getElementById("nextSlideBtn");
  const stageIndexEl = document.getElementById("stageIndex");

  if (!track || slides.length === 0) return;

  let currentIndex = 0;

  const setActive = (index) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    currentIndex = clamped;

    slides.forEach((s, i) => s.classList.toggle("is-active", i === clamped));
    rosterBtns.forEach((b, i) => {
      const active = i === clamped;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });

    const theme = slides[clamped].dataset.theme || "youtube";
    activeTheme = theme;
    document.body.setAttribute("data-active-theme", theme);

    if (stageIndexEl) {
      stageIndexEl.textContent = `0${clamped + 1}`;
    }
  };

  const scrollToSlide = (index) => {
    const clamped = (index + slides.length) % slides.length;
    const target = slides[clamped];
    if (!target) return;

    const targetLeft = target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth"
    });
    setActive(clamped);
  };

  // Detect active slide cleanly on horizontal scroll/swipe
  let scrollTimeout = null;
  track.addEventListener("scroll", () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;

      slides.forEach((slide, idx) => {
        const slideCenter = slide.offsetLeft + slide.clientWidth / 2;
        const dist = Math.abs(trackCenter - slideCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      setActive(closestIdx);
    }, 60);
  }, { passive: true });

  // Roster clicks
  rosterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.target || 0);
      scrollToSlide(idx);
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
  });

  // Prev / Next arrow clicks
  prevBtn?.addEventListener("click", () => scrollToSlide(currentIndex - 1));
  nextBtn?.addEventListener("click", () => scrollToSlide(currentIndex + 1));
  document.getElementById("exploreMultiverseBtn")?.addEventListener("click", () => scrollToSlide(1));

  // Keyboard Left/Right navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      scrollToSlide(currentIndex + 1);
    } else if (e.key === "ArrowLeft") {
      scrollToSlide(currentIndex - 1);
    }
  });

  // Desktop Mouse Drag-to-Scroll (ignoring clicks on links/buttons)
  let isDown = false;
  let startX = 0;
  let scrollStart = 0;
  let moved = false;

  track.addEventListener("mousedown", (e) => {
    if (e.target.closest("a, button")) return;
    isDown = true;
    moved = false;
    startX = e.pageX - track.offsetLeft;
    scrollStart = track.scrollLeft;
    track.classList.add("is-dragging");
  });

  window.addEventListener("mouseup", () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("is-dragging");
    if (moved) {
      // Snap to nearest slide after drag release
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;
      slides.forEach((slide, idx) => {
        const dist = Math.abs(trackCenter - (slide.offsetLeft + slide.clientWidth / 2));
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      scrollToSlide(closestIdx);
    }
  });

  track.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.25;
    if (Math.abs(walk) > 6) moved = true;
    track.scrollLeft = scrollStart - walk;
  });

  setActive(0);
}

function initCopyButtons() {
  document.querySelectorAll(".copy-link-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const url = btn.dataset.copy;
      if (!url) return;
      await copyText(url, "Enlace copiado al portapapeles");
    });
  });
}

async function copyText(text, successMsg) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const temp = document.createElement("input");
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }
    showToast(successMsg);
  } catch {
    showToast("No se pudo copiar el enlace");
  }
}

function initShareButton() {
  const shareBtn = document.getElementById("shareBtn");
  shareBtn?.addEventListener("click", async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "JeysonPlay — Hub Gamer & Redes",
          text: "Explora todas las redes de JeysonPlay:",
          url: window.location.href
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    await copyText(window.location.href, "Enlace de la página copiado");
  });
}

function initBackTop() {
  document.getElementById("backTopBtn")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Subtle floating sakura / energy particles synced to active character
function initParticleCanvas() {
  const canvas = document.getElementById("fxCanvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let dots = [];

  const setup = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = w < 768 ? 24 : 44;
    dots = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: -(Math.random() * 0.45 + 0.2),
      vx: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 2.6 + 1.2,
      alpha: Math.random() * 0.5 + 0.2,
      colorIdx: i % 3
    }));
  };

  const render = () => {
    ctx.clearRect(0, 0, w, h);
    const palette = THEME_PARTICLES[activeTheme] || THEME_PARTICLES.youtube;

    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;

      if (d.y < -10) {
        d.y = h + 10;
        d.x = Math.random() * w;
      }
      if (d.x < -10) d.x = w + 10;
      if (d.x > w + 10) d.x = -10;

      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = palette[d.colorIdx];
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(render);
  };

  setup();
  window.addEventListener("resize", setup);
  render();
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
