(function () {
  const cfg = window.SITE_CONFIG || {};

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && typeof val === "string") {
      el.textContent = val;
    }
  }

  if (cfg.pageTitle) document.title = cfg.pageTitle;
  setText("step1-text", cfg.step1Text);
  setText("step1-btn", cfg.step1Btn);
  setText("step2-text", cfg.step2Text);
  setText("step2-btn", cfg.step2Btn);
  setText("step3-title", cfg.step3Title);
  setText("step3-btn", cfg.step3Btn);
  setText("ask-text", cfg.askText);
  setText("yes-btn", cfg.yesBtn);
  setText("no-btn", cfg.noBtn);
  setText("yes-text", cfg.yesText);
  setText("no-text", cfg.noText);

  // Stickers
  const stickerCloud = document.getElementById("sticker-cloud");
  if (stickerCloud && Array.isArray(cfg.stickers)) {
    cfg.stickers.forEach((label) => {
      const span = document.createElement("span");
      span.className = "sticker";
      span.textContent = label;
      stickerCloud.appendChild(span);
    });
  }

  // Cat GIFs + uploaded images
  const cats = cfg.catGifs || {};
  const media = window.UPLOADED_MEDIA || {};
  const setSrc = (id, url, fallbackUrl) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (fallbackUrl) {
      el.addEventListener("error", () => {
        if (el.src !== fallbackUrl) el.src = fallbackUrl;
      }, { once: true });
    }
    if (url) {
      el.src = url;
    } else if (fallbackUrl) {
      el.src = fallbackUrl;
    }
  };
  setSrc("img-knock", cats.knock, media.knockStill);
  setSrc("img-shy-dog", media.shyDog, "assets/shydog.jpg");
  setSrc("gif-room", cats.room);
  setSrc("gif-happy", cats.happy);
  setSrc("crying-cat-img", window.CRYING_CAT_DATA_URI, "assets/crying-cat.jpg");

  // Sequential window transitions
  let current = 1;
  let busy = false;
  const windows = Array.from(document.querySelectorAll(".window"));
  const dots = Array.from(document.querySelectorAll(".dot"));

  function goTo(step) {
    if (busy || step === current) return;
    const fromEl = windows.find((w) => Number(w.dataset.step) === current);
    const toEl = windows.find((w) => Number(w.dataset.step) === step);
    if (!fromEl || !toEl) return;

    busy = true;
    fromEl.classList.remove("is-active", "enter");
    fromEl.classList.add("leave");

    setTimeout(() => {
      fromEl.classList.remove("leave");
      toEl.classList.add("is-active", "enter");
      current = step;

      dots.forEach((d) => {
        const n = Number(d.dataset.dot);
        d.classList.toggle("is-active", n === step);
        d.classList.toggle("is-done", n < step);
      });

      setTimeout(() => {
        toEl.classList.remove("enter");
        busy = false;
      }, 320);
    }, 180);
  }

  document.querySelectorAll(".next-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = Number(btn.dataset.next);
      if (next) goTo(next);
    });
  });

  // Natural falling flower petals on canvas
  const canvas = document.getElementById("petals-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const palette = [
    "rgba(255, 182, 205, 0.72)",
    "rgba(255, 206, 222, 0.78)",
    "rgba(255, 160, 190, 0.65)",
    "rgba(255, 226, 236, 0.82)"
  ];
  const petals = [];

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createPetal(startTop) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return {
      x: Math.random() * w,
      y: startTop ? -20 - Math.random() * 80 : Math.random() * h,
      size: 6 + Math.random() * 7,
      speedY: 0.65 + Math.random() * 0.95,
      speedX: -0.35 + Math.random() * 0.7,
      swayAmp: 0.4 + Math.random() * 0.8,
      swayFreq: 0.012 + Math.random() * 0.015,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      flip: Math.random() * Math.PI,
      flipSpeed: 0.02 + Math.random() * 0.025,
      color: palette[Math.floor(Math.random() * palette.length)]
    };
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.flip)));
    ctx.fillStyle = p.color;

    // Soft cherry-blossom petal shape with tiny notch
    const s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.95, -s * 0.75, s * 0.9, s * 0.55, 0, s);
    ctx.bezierCurveTo(-s * 0.9, s * 0.55, -s * 0.95, -s * 0.75, 0, -s);
    ctx.fill();
    ctx.restore();
  }

  if (canvas && ctx) {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const count = Math.min(34, Math.max(20, Math.floor(window.innerWidth / 28)));
    for (let i = 0; i < count; i++) {
      petals.push(createPetal(false));
    }

    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.phase += p.swayFreq;
        p.x += p.speedX + Math.sin(p.phase) * p.swayAmp;
        p.y += p.speedY;
        p.rot += p.rotSpeed;
        p.flip += p.flipSpeed;

        drawPetal(p);

        if (p.y > window.innerHeight + 25 || p.x < -30 || p.x > window.innerWidth + 30) {
          petals[i] = createPetal(true);
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Reddit link
  const cleanUser = (cfg.redditUsername || "").replace(/^u\//i, "").trim();
  const redditLink = document.getElementById("reddit-link");
  const redditHandle = document.getElementById("reddit-handle");
  if (redditLink) {
    redditLink.href = cleanUser
      ? `https://www.reddit.com/user/${encodeURIComponent(cleanUser)}/`
      : "https://www.reddit.com";
  }
  if (redditHandle && cleanUser && cleanUser !== "YOUR_REDDIT_USERNAME") {
    redditHandle.textContent = `u/${cleanUser}`;
  }

  // Yes / No
  const askView = document.getElementById("ask-view");
  const yesView = document.getElementById("yes-view");
  const noView = document.getElementById("no-view");
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");

  if (yesBtn && askView && yesView) {
    yesBtn.addEventListener("click", () => {
      askView.classList.add("hidden");
      yesView.classList.remove("hidden");
      // Add a gentle extra flurry of petals on Yes
      for (let i = 0; i < 16; i++) {
        petals.push(createPetal(true));
      }
    });
  }

  if (noBtn && askView && noView) {
    noBtn.addEventListener("click", () => {
      askView.classList.add("hidden");
      noView.classList.remove("hidden");
    });
  }
})();
