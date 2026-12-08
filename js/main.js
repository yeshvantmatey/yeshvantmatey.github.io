/* ==========================================================================
   Core UI Interactions:
   - Default Nocturnal Observatory Theme & Toggle
   - Interactive Research Arc Filter Jump
   - Scroll-Reveal & Active Nav Scroll-Spy
   ========================================================================== */

(() => {
  const STORAGE_KEY = "ym-portfolio-theme";
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const sunIcon = document.getElementById("icon-sun");
  const moonIcon = document.getElementById("icon-moon");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    if (sunIcon && moonIcon) {
      sunIcon.style.display = isDark ? "block" : "none";
      moonIcon.style.display = isDark ? "none" : "block";
    }
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  // Default to Nocturnal Observatory dark theme unless the user saved light
  const savedTheme = localStorage.getItem(STORAGE_KEY);
  applyTheme(savedTheme || "dark");

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_KEY, next);
      applyTheme(next);
    });
  }

  // Mobile navigation toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Interactive Research Arc Cards -> Filter & Jump to Projects
  document.querySelectorAll("[data-arc-filter]").forEach((card) => {
    card.addEventListener("click", () => {
      const cat = card.getAttribute("data-arc-filter");
      if (window.PortfolioProjectsUI && typeof window.PortfolioProjectsUI.setCategory === "function") {
        window.PortfolioProjectsUI.setCategory(cat);
      }
      const projectsEl = document.getElementById("projects");
      if (projectsEl) projectsEl.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Scroll-reveal sections smoothly
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (revealEls.length && "IntersectionObserver" in window) {
    const revObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.02 }
    );
    revealEls.forEach((el) => revObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Scroll-spy for section navigation
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));

  if (sections.length && navAnchors.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navAnchors.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -58% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }
})();
