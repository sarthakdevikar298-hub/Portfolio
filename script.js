document.addEventListener("DOMContentLoaded", () => {
  const progress = document.getElementById("scrollProgress");
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("navLinks");
  const toggle = document.getElementById("menuToggle");
  const links = [...document.querySelectorAll(".nav-links a")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateScrollUI = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) {
      const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
      progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    }
    header?.classList.toggle("scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  const closeMenu = () => {
    nav?.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "Open navigation");
  };

  toggle?.addEventListener("click", () => {
    const isOpen = nav?.classList.toggle("open") ?? false;
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  links.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("click", (event) => {
    if (nav?.classList.contains("open") &&
        !nav.contains(event.target) &&
        !toggle?.contains(event.target)) closeMenu();
  });

  const printButton = document.getElementById("printResume");
  printButton?.addEventListener("click", () => window.print());

  const typing = document.getElementById("typing");
  if (typing && !reducedMotion) {
    let roles = [];
    try { roles = JSON.parse(typing.dataset.roles || "[]"); } catch { roles = []; }
    if (roles.length) {
      let roleIndex = 0;
      let charIndex = 0;
      let deleting = false;
      const typeNext = () => {
        const currentRole = roles[roleIndex];
        typing.textContent = currentRole.slice(0, charIndex);
        let delay = deleting ? 38 : 72;
        if (!deleting && charIndex === currentRole.length) {
          deleting = true;
          delay = 1400;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          delay = 280;
        } else {
          charIndex += deleting ? -1 : 1;
        }
        window.setTimeout(typeNext, delay);
      };
      window.setTimeout(typeNext, 650);
    }
  }

  const reveals = [...document.querySelectorAll(".reveal")];
  reveals.forEach((element) => {
    const siblings = [...element.parentElement.children].filter((item) => item.classList.contains("reveal"));
    element.style.setProperty("--d", `${Math.max(0, siblings.indexOf(element)) * 85}ms`);
  });

  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((element) => revealObserver.observe(element));

    const sections = [...document.querySelectorAll("main section[id]")];
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((section) => sectionObserver.observe(section));
  } else {
    reveals.forEach((element) => element.classList.add("visible"));
  }
});
