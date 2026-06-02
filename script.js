(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile nav
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const body = document.body;

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      body.classList.toggle("nav-open", !expanded);
      updateNavIndicator();
    });

    navMenu?.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        body.classList.remove("nav-open");
      });
    });
  }

  // Active nav + indicator
  const indicator = document.querySelector(".nav-indicator");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const desktopNav = window.matchMedia("(min-width: 1024px)");
  let resizeTimer = null;
  let indicatorFrame = null;

  function moveIndicatorTo(linkEl) {
    if (!indicator || !navMenu) return;
    if (!desktopNav.matches || !linkEl) {
      indicator.style.opacity = "0";
      return;
    }
    const menuRect = navMenu.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    const x = linkRect.left - menuRect.left;
    indicator.style.width = `${linkRect.width}px`;
    indicator.style.transform = `translate(${x}px, -50%)`;
    indicator.style.opacity = "1";
  }

  function setActiveLink(id) {
    let active = null;
    navLinks.forEach((link) => {
      const match = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", match);
      if (match) active = link;
    });
    moveIndicatorTo(active);
  }

  function updateNavIndicator() {
    const active = document.querySelector(".nav-link.active");
    moveIndicatorTo(active);
  }

  if ("IntersectionObserver" in window) {
    const navIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveLink(entry.target.id);
        });
      },
      { threshold: 0.55 }
    );
    sections.forEach((s) => navIO.observe(s));
  }

  function scheduleNavIndicatorUpdate() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      requestAnimationFrame(updateNavIndicator);
    }, 80);
  }

  function requestNavIndicatorUpdate() {
    if (indicatorFrame) return;
    indicatorFrame = requestAnimationFrame(() => {
      updateNavIndicator();
      indicatorFrame = null;
    });
  }

  window.addEventListener("resize", scheduleNavIndicatorUpdate);
  window.addEventListener("scroll", requestNavIndicatorUpdate, { passive: true });
  desktopNav.addEventListener?.("change", updateNavIndicator);
  document.fonts?.ready.then(updateNavIndicator);
  requestAnimationFrame(updateNavIndicator);

  // Reveal + stagger
  const revealEls = document.querySelectorAll(".reveal");

  function staggerChildren(parent) {
    const items = parent.querySelectorAll(".stagger-item");
    items.forEach((item, i) => {
      const delay = Math.min(i * 60, 280);
      item.style.transitionDelay = `${delay}ms`;
      item.classList.add("in");
    });
  }

  if ("IntersectionObserver" in window && !prefersReduced) {
    const revealIO = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          staggerChildren(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => revealIO.observe(el));
  } else {
    revealEls.forEach((el) => {
      el.classList.add("in");
      staggerChildren(el);
    });
  }

  // Calm hero floating
  if (!prefersReduced) {
    const heroAssets = document.querySelectorAll(".hero-decor .floaty");
    heroAssets.forEach((el, i) => {
      const amp = 1.1 + (i % 3) * 0.3;
      const speed = 0.00055 + i * 0.00004;

      const animate = (t) => {
        const y = Math.sin(t * speed) * amp;
        el.style.translate = `0 ${y}px`;
        requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    });
  }

  // Pointer-responsive microinteractions
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    let pointerFrame = null;
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;

    window.addEventListener("pointermove", (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;

      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        document.body.style.setProperty("--cursor-x", `${pointerX}px`);
        document.body.style.setProperty("--cursor-y", `${pointerY}px`);
        pointerFrame = null;
      });
    });

    const heroWrap = document.querySelector(".hero-wrap");
    if (heroWrap) {
      heroWrap.addEventListener("pointermove", (e) => {
        const rect = heroWrap.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        heroWrap.style.setProperty("--hero-drift-x", `${nx * 12}px`);
        heroWrap.style.setProperty("--hero-drift-y", `${ny * 8}px`);
      });

      heroWrap.addEventListener("pointerleave", () => {
        heroWrap.style.setProperty("--hero-drift-x", "0px");
        heroWrap.style.setProperty("--hero-drift-y", "0px");
      });
    }

    document.querySelectorAll(".card:not(.voice)").forEach((card) => {
      card.classList.add("motion-card");

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 4;
        const ry = (px - 0.5) * 5;

        card.style.setProperty("--card-rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--card-ry", `${ry.toFixed(2)}deg`);
        card.style.setProperty("--shine-x", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--shine-y", `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--card-rx", "0deg");
        card.style.setProperty("--card-ry", "0deg");
        card.style.setProperty("--shine-x", "50%");
        card.style.setProperty("--shine-y", "50%");
      });
    });

    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - (rect.left + rect.width / 2);
        const y = e.clientY - (rect.top + rect.height / 2);
        btn.style.setProperty("--magnet-x", `${Math.max(-4, Math.min(4, x * 0.08)).toFixed(2)}px`);
        btn.style.setProperty("--magnet-y", `${Math.max(-3, Math.min(3, y * 0.08)).toFixed(2)}px`);
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--magnet-x", "0px");
        btn.style.setProperty("--magnet-y", "0px");
      });
    });
  }

  // FAQ
  const faqButtons = [...document.querySelectorAll(".faq-trigger")];

  function closeOthers(except = null) {
    faqButtons.forEach((btn) => {
      if (btn === except) return;
      btn.setAttribute("aria-expanded", "false");
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      if (panel) {
        panel.classList.remove("open");
        panel.hidden = true;
      }
    });
  }

  faqButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      const expanded = btn.getAttribute("aria-expanded") === "true";

      closeOthers(btn);

      if (!panel) return;
      btn.setAttribute("aria-expanded", String(!expanded));
      if (expanded) {
        panel.classList.remove("open");
        panel.hidden = true;
      } else {
        panel.hidden = false;
        requestAnimationFrame(() => panel.classList.add("open"));
      }
    });

    btn.addEventListener("keydown", (e) => {
      const idx = faqButtons.indexOf(btn);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        faqButtons[(idx + 1) % faqButtons.length].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        faqButtons[(idx - 1 + faqButtons.length) % faqButtons.length].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        faqButtons[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        faqButtons[faqButtons.length - 1].focus();
      } else if (e.key === "Escape") {
        closeOthers();
        btn.focus();
      }
    });
  });
})();
