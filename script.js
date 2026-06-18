(() => {
  const CONTACT_EMAIL = "hello@codebyrc.com";
  const CONTACT_PHONE = "+919876543210";
  const WHATSAPP_NUMBER = "919876543210";
  const SITE_URL = "https://codebyrc.com/";
  const THEME_KEY = "codebyrc-portfolio-theme";
  const SUBMIT_THROTTLE_KEY = "codebyrc-portfolio-last-submit";
  const LAST_LEAD_KEY = "codebyrc-portfolio-last-lead";
  const SUBMIT_THROTTLE_MS = 60_000;
  const MIN_SUBMIT_DELAY_MS = 3500;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const typedPhrases = [
    "small business websites that get inquiries",
    "coaching and clinic website demos",
    "fast landing pages with clear CTAs",
    "mobile-friendly websites for local brands",
  ];

  const generatedArt = {
    profile: createProfileArtUri(),
    coachingdemo: createProjectArtUri({
      title: "Coaching Center Demo",
      accentA: "#4c8dff",
      accentB: "#93beff",
      label: "Admission Focus",
      lines: ["Courses and results section", "Inquiry form and WhatsApp CTA", "Trust-building institute layout"],
    }),
    clinicdemo: createProjectArtUri({
      title: "Clinic Website Demo",
      accentA: "#1f67ff",
      accentB: "#8abbff",
      label: "Patient Friendly",
      lines: ["Doctor profile and services", "Appointment CTA and timings", "Map and clinic details section"],
    }),
    businessdemo: createProjectArtUri({
      title: "Business Landing Demo",
      accentA: "#154dce",
      accentB: "#79acff",
      label: "Lead Generation",
      lines: ["Offer section and trust badges", "Strong CTA layout", "Lead form for service inquiries"],
    }),
  };

  const formFieldConfig = {
    name: {
      maxLength: 80,
      validate: (value) => {
        if (!value) {
          return "Please enter your name.";
        }

        if (value.length < 2) {
          return "Name should be at least 2 characters long.";
        }

        if (!/^[A-Za-z][A-Za-z\s.'-]+$/.test(value)) {
          return "Use letters, spaces, apostrophes, periods, or hyphens only.";
        }

        return "";
      },
    },
    businessType: {
      maxLength: 60,
      validate: (value) => {
        if (!value) {
          return "Please select your business type.";
        }

        return "";
      },
    },
    phone: {
      maxLength: 18,
      validate: (value) => {
        if (!value) {
          return "Please enter your phone or WhatsApp number.";
        }

        const digitCount = value.replace(/\D/g, "").length;
        if (!/^\+?[0-9\s()-]+$/.test(value) || digitCount < 7 || digitCount > 15) {
          return "Enter a valid phone number with 7 to 15 digits.";
        }

        return "";
      },
    },
    websiteNeed: {
      maxLength: 80,
      validate: (value) => {
        if (!value) {
          return "Please select the type of website you need.";
        }

        return "";
      },
    },
    budget: {
      maxLength: 40,
      validate: (value) => {
        if (!value) {
          return "Please select your budget range.";
        }

        return "";
      },
    },
    message: {
      maxLength: 1200,
      multiline: true,
      validate: (value) => {
        if (!value) {
          return "Please enter your message.";
        }

        if (value.length < 20) {
          return "Message should be at least 20 characters long.";
        }

        return "";
      },
    },
  };

  const dom = {
    backToTop: document.querySelector("#back-to-top"),
    currentYear: document.querySelector("#current-year"),
    fields: {
      name: document.querySelector("#name"),
      businessType: document.querySelector("#business-type"),
      phone: document.querySelector("#phone"),
      websiteNeed: document.querySelector("#website-need"),
      budget: document.querySelector("#budget"),
      message: document.querySelector("#message"),
    },
    filterButtons: Array.from(document.querySelectorAll(".filter-button")),
    form: document.querySelector("#contact-form"),
    formStart: document.querySelector("#form-start"),
    formStatus: document.querySelector("#form-status"),
    heroPhoto: document.querySelector("#hero-photo"),
    menuToggle: document.querySelector("#menu-toggle"),
    navLinks: Array.from(document.querySelectorAll(".site-nav a")),
    progressBar: document.querySelector("#scroll-progress-bar"),
    projectCards: Array.from(document.querySelectorAll(".project-card")),
    projectDemoButtons: Array.from(document.querySelectorAll(".project-demo-button")),
    projectEmpty: document.querySelector("#projects-empty"),
    projectImages: Array.from(document.querySelectorAll(".project-image")),
    revealItems: Array.from(document.querySelectorAll(".reveal")),
    scrollHeader: document.querySelector(".site-header"),
    siteNav: document.querySelector("#site-nav"),
    skillFills: Array.from(document.querySelectorAll(".skill-meter__fill")),
    submitButton: document.querySelector("#submit-button"),
    themeMeta: document.querySelector('meta[name="theme-color"]'),
    themeToggle: document.querySelector("#theme-toggle"),
    typedText: document.querySelector("#typed-text"),
  };

  function init() {
    setCurrentYear();
    setFormStart();
    applyStoredTheme();
    assignGeneratedImages();
    injectStructuredData();
    bindEvents();
    initRevealObserver();
    initSkillObserver();
    startTypingEffect();
    updateScrollUI();
  }

  function bindEvents() {
    window.addEventListener("scroll", updateScrollUI, { passive: true });
    window.addEventListener("resize", closeMobileNav);

    if (dom.themeToggle) {
      dom.themeToggle.addEventListener("click", toggleTheme);
    }

    if (dom.menuToggle) {
      dom.menuToggle.addEventListener("click", toggleMobileNav);
    }

    dom.navLinks.forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });

    document.addEventListener("click", (event) => {
      if (!dom.siteNav || !dom.menuToggle) {
        return;
      }

      const clickedInsideNav = dom.siteNav.contains(event.target);
      const clickedMenuButton = dom.menuToggle.contains(event.target);

      if (!clickedInsideNav && !clickedMenuButton) {
        closeMobileNav();
      }
    });

    if (dom.backToTop) {
      dom.backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }

    dom.filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        filterProjects(button.dataset.filter || "all");
      });
    });

    dom.projectDemoButtons.forEach((button) => {
      button.addEventListener("click", () => {
        openProjectDemo(button);
      });
    });

    if (dom.form) {
      Object.entries(dom.fields).forEach(([fieldName, element]) => {
        if (!element) {
          return;
        }

        element.addEventListener("blur", () => {
          element.dataset.touched = "true";
          validateField(fieldName, true);
        });

        element.addEventListener("input", () => {
          sanitizeFieldValue(fieldName, true, false);

          if (element.dataset.touched === "true") {
            validateField(fieldName, true);
          }
        });

        element.addEventListener("change", () => {
          sanitizeFieldValue(fieldName, true, false);

          if (element.dataset.touched === "true") {
            validateField(fieldName, true);
          }
        });
      });

      dom.form.addEventListener("submit", handleFormSubmit);
    }
  }

  function setCurrentYear() {
    if (dom.currentYear) {
      dom.currentYear.textContent = String(new Date().getFullYear());
    }
  }

  function setFormStart() {
    if (dom.formStart) {
      dom.formStart.value = String(Date.now());
    }
  }

  function applyStoredTheme() {
    const storedTheme = localStorage.getItem(THEME_KEY);
    const fallbackTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    setTheme(storedTheme || fallbackTheme, false);
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    setTheme(currentTheme === "light" ? "dark" : "light", true);
  }

  function setTheme(theme, persist) {
    const normalizedTheme = theme === "light" ? "light" : "dark";
    const isLight = normalizedTheme === "light";

    document.documentElement.setAttribute("data-theme", normalizedTheme);

    if (dom.themeToggle) {
      dom.themeToggle.setAttribute("aria-pressed", String(isLight));
      dom.themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    }

    if (dom.themeMeta) {
      dom.themeMeta.setAttribute("content", isLight ? "#f5f9ff" : "#060b14");
    }

    if (persist) {
      localStorage.setItem(THEME_KEY, normalizedTheme);
    }
  }

  function toggleMobileNav() {
    if (!dom.siteNav || !dom.menuToggle) {
      return;
    }

    const isOpen = dom.siteNav.classList.toggle("is-open");
    dom.menuToggle.classList.toggle("is-active", isOpen);
    dom.menuToggle.setAttribute("aria-expanded", String(isOpen));
    dom.menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  }

  function closeMobileNav() {
    if (!dom.siteNav || !dom.menuToggle) {
      return;
    }

    dom.siteNav.classList.remove("is-open");
    dom.menuToggle.classList.remove("is-active");
    dom.menuToggle.setAttribute("aria-expanded", "false");
    dom.menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? Math.min((scrollTop / scrollHeight) * 100, 100) : 0;

    if (dom.progressBar) {
      dom.progressBar.style.width = `${progress}%`;
    }

    if (dom.scrollHeader) {
      dom.scrollHeader.classList.toggle("is-scrolled", scrollTop > 12);
    }

    if (dom.backToTop) {
      dom.backToTop.classList.toggle("is-visible", scrollTop > 420);
    }
  }

  function startTypingEffect() {
    if (!dom.typedText) {
      return;
    }

    if (prefersReducedMotion) {
      dom.typedText.textContent = typedPhrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    const tick = () => {
      const currentPhrase = typedPhrases[phraseIndex];
      charIndex += isDeleting ? -1 : 1;
      dom.typedText.textContent = currentPhrase.slice(0, charIndex);

      let delay = isDeleting ? 40 : 70;

      if (!isDeleting && charIndex === currentPhrase.length) {
        delay = 1300;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        phraseIndex = (phraseIndex + 1) % typedPhrases.length;
        isDeleting = false;
        delay = 220;
      }

      window.setTimeout(tick, delay);
    };

    tick();
  }

  function initRevealObserver() {
    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      dom.revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, revealObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );

    dom.revealItems.forEach((item) => observer.observe(item));
  }

  function initSkillObserver() {
    if (!dom.skillFills.length) {
      return;
    }

    const fillBars = () => {
      dom.skillFills.forEach((bar) => {
        const progress = Number(bar.dataset.progress || "0");
        bar.style.width = `${progress}%`;
      });
    };

    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      fillBars();
      return;
    }

    const observer = new IntersectionObserver(
      (entries, skillObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          fillBars();
          skillObserver.disconnect();
        });
      },
      { threshold: 0.35 }
    );

    const panel = dom.skillFills[0]?.closest(".skills-panel");
    if (panel) {
      observer.observe(panel);
    }
  }

  function filterProjects(filter) {
    const activeFilter = filter || "all";
    let visibleCount = 0;

    dom.filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    dom.projectCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(/\s+/).filter(Boolean);
      const isVisible = activeFilter === "all" || categories.includes(activeFilter);

      card.hidden = !isVisible;
      if (isVisible) {
        visibleCount += 1;
      }
    });

    if (dom.projectEmpty) {
      dom.projectEmpty.hidden = visibleCount > 0;
    }
  }

  function openProjectDemo(button) {
    const demoKey = button.dataset.demoKey;
    const card = button.closest(".project-card");
    const title = card?.querySelector("h3")?.textContent?.trim() || "Project Demo";
    const description = card?.querySelector("p")?.textContent?.trim() || "";
    const imageSrc = demoKey && generatedArt[demoKey] ? generatedArt[demoKey] : "";

    const previewMarkup = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <style>
      body {
        margin: 0;
        padding: 2rem;
        font-family: Inter, Arial, sans-serif;
        background: linear-gradient(180deg, #08111f 0%, #10213f 100%);
        color: #f5f9ff;
      }
      main {
        max-width: 920px;
        margin: 0 auto;
        padding: 1.4rem;
        border-radius: 28px;
        background: rgba(8, 16, 30, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.28);
      }
      img {
        width: 100%;
        display: block;
        border-radius: 18px;
      }
      h1 {
        margin: 0 0 0.75rem;
        font-size: 2rem;
      }
      p {
        margin: 0;
        color: #c9d7eb;
        line-height: 1.7;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(description)}</p>
      <div style="margin-top: 1.25rem;">
        <img src="${imageSrc}" alt="${escapeHtml(title)} demo preview">
      </div>
    </main>
  </body>
</html>`;

    const blob = new Blob([previewMarkup], { type: "text/html;charset=utf-8" });
    const previewUrl = URL.createObjectURL(blob);
    const previewWindow = window.open(previewUrl, "_blank", "noopener,noreferrer");

    if (!previewWindow) {
      window.location.href = previewUrl;
    }

    window.setTimeout(() => {
      URL.revokeObjectURL(previewUrl);
    }, 60_000);
  }

  function assignGeneratedImages() {
    if (dom.heroPhoto) {
      dom.heroPhoto.src = generatedArt.profile;
    }

    dom.projectImages.forEach((image) => {
      const imageKey = image.dataset.projectImage;
      if (imageKey && generatedArt[imageKey]) {
        image.src = generatedArt[imageKey];
      }
    });
  }

  function createProfileArtUri() {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 480" role="img" aria-label="Profile illustration">
        <defs>
          <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#081222" />
            <stop offset="100%" stop-color="#1b4fd7" />
          </linearGradient>
        </defs>
        <rect width="420" height="480" rx="40" fill="url(#panel)" />
        <circle cx="336" cy="96" r="72" fill="#7eb4ff" opacity="0.18" />
        <circle cx="104" cy="392" r="96" fill="#93beff" opacity="0.12" />
        <rect x="48" y="48" width="324" height="384" rx="32" fill="#091120" opacity="0.28" stroke="#ffffff" stroke-opacity="0.16" />
        <circle cx="210" cy="174" r="84" fill="#f4d1b4" />
        <path d="M126 174c12-62 72-100 130-88 31 6 57 25 72 55-20-12-44-22-73-27-31 24-77 39-129 39z" fill="#07101d" />
        <rect x="132" y="278" width="156" height="70" rx="24" fill="#ffffff" fill-opacity="0.1" />
        <text x="210" y="323" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="54" font-weight="800" text-anchor="middle">CR</text>
        <text x="210" y="386" fill="#dce9ff" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="600" text-anchor="middle">Business Website Developer</text>
      </svg>
    `;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
  }

  function createProjectArtUri({ title, accentA, accentB, label, lines }) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" role="img" aria-label="${escapeXml(title)}">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#091120" />
            <stop offset="100%" stop-color="${accentA}" />
          </linearGradient>
        </defs>
        <rect width="640" height="420" rx="28" fill="url(#bg)" />
        <circle cx="516" cy="90" r="66" fill="${accentB}" opacity="0.22" />
        <circle cx="104" cy="334" r="90" fill="${accentA}" opacity="0.15" />
        <rect x="48" y="56" width="544" height="308" rx="28" fill="#0a1221" fill-opacity="0.34" stroke="#ffffff" stroke-opacity="0.18" />
        <rect x="74" y="88" width="180" height="180" rx="22" fill="#ffffff" fill-opacity="0.08" />
        <rect x="102" y="118" width="124" height="12" rx="6" fill="${accentB}" />
        <rect x="102" y="146" width="96" height="10" rx="5" fill="#ffffff" fill-opacity="0.24" />
        <rect x="286" y="110" width="220" height="20" rx="10" fill="#ffffff" fill-opacity="0.72" />
        <rect x="286" y="150" width="210" height="10" rx="5" fill="#ffffff" fill-opacity="0.25" />
        <rect x="286" y="176" width="226" height="10" rx="5" fill="#ffffff" fill-opacity="0.2" />
        <rect x="286" y="202" width="186" height="10" rx="5" fill="#ffffff" fill-opacity="0.2" />
        <rect x="286" y="236" width="138" height="36" rx="18" fill="${accentB}" />
        <text x="48" y="390" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="800">${escapeXml(title)}</text>
        <text x="494" y="130" fill="${accentB}" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">${escapeXml(label)}</text>
        <text x="102" y="202" fill="#dce9ff" font-family="Inter, Arial, sans-serif" font-size="15">${escapeXml(lines[0])}</text>
        <text x="102" y="226" fill="#dce9ff" font-family="Inter, Arial, sans-serif" font-size="15">${escapeXml(lines[1])}</text>
        <text x="102" y="250" fill="#dce9ff" font-family="Inter, Arial, sans-serif" font-size="15">${escapeXml(lines[2])}</text>
      </svg>
    `;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
  }

  function escapeXml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&apos;");
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function sanitizeFieldValue(fieldName, updateValue, finalPass = true) {
    const field = dom.fields[fieldName];
    const config = formFieldConfig[fieldName];

    if (!field || !config) {
      return "";
    }

    const sanitized = sanitizeText(field.value, config.maxLength, Boolean(config.multiline), finalPass);

    if (updateValue) {
      field.value = sanitized;
    }

    return sanitized;
  }

  function sanitizeText(value, maxLength, multiline, finalPass) {
    const normalized = String(value || "")
      .normalize("NFKC")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/[<>`]/g, "")
      .slice(0, maxLength);

    if (multiline) {
      const cleaned = normalized
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n");

      return finalPass ? cleaned.trim() : cleaned;
    }

    const singleLine = normalized.replace(/\s+/g, " ");
    return finalPass ? singleLine.trim() : singleLine;
  }

  function containsUnsafeMarkup(value) {
    return /<\s*\/?\s*(script|iframe|object|embed|svg|img)\b|on\w+\s*=|javascript:|data:text\/html/iu.test(value);
  }

  function validateField(fieldName, showError) {
    const field = dom.fields[fieldName];
    const config = formFieldConfig[fieldName];

    if (!field || !config) {
      return { isValid: true, value: "" };
    }

    const rawValue = field.value;
    const sanitizedValue = sanitizeFieldValue(fieldName, true);

    if (containsUnsafeMarkup(rawValue)) {
      setFieldError(field, "Unsafe markup is not allowed in this field.", showError);
      return { isValid: false, value: sanitizedValue };
    }

    const errorMessage = config.validate(sanitizedValue);
    setFieldError(field, errorMessage, showError);

    return { isValid: !errorMessage, value: sanitizedValue };
  }

  function setFieldError(field, message, showError) {
    const fieldWrapper = field.closest(".form-field");
    const errorNode = document.querySelector(`#${field.id}-error`);
    const hasError = Boolean(message);

    field.setAttribute("aria-invalid", String(hasError));
    fieldWrapper?.classList.toggle("has-error", hasError);

    if (errorNode) {
      errorNode.textContent = showError ? message : "";
    }
  }

  function showFormStatus(message, type) {
    if (!dom.formStatus) {
      return;
    }

    dom.formStatus.textContent = message;
    dom.formStatus.classList.toggle("is-error", type === "error");
    dom.formStatus.classList.toggle("is-success", type === "success");
  }

  function setSubmitLoading(isLoading) {
    if (!dom.submitButton) {
      return;
    }

    dom.submitButton.disabled = isLoading;
    dom.submitButton.classList.toggle("is-loading", isLoading);
    dom.form?.setAttribute("aria-busy", String(isLoading));

    const label = dom.submitButton.querySelector(".btn__label");
    if (label) {
      label.textContent = isLoading ? "Preparing Message..." : "Send Inquiry";
    }
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    showFormStatus("", "");

    Object.values(dom.fields).forEach((field) => {
      if (field) {
        field.dataset.touched = "true";
      }
    });

    const honeypot = document.querySelector("#company");
    const startedAt = Number(dom.formStart?.value || "0");
    const lastSubmitAt = Number(localStorage.getItem(SUBMIT_THROTTLE_KEY) || "0");

    if (honeypot && honeypot.value.trim()) {
      showFormStatus("Spam check triggered. Please refresh and try again.", "error");
      return;
    }

    if (Date.now() - startedAt < MIN_SUBMIT_DELAY_MS) {
      showFormStatus("Please take a moment to complete the form before sending.", "error");
      return;
    }

    if (Date.now() - lastSubmitAt < SUBMIT_THROTTLE_MS) {
      showFormStatus("Please wait a minute before sending another message.", "error");
      return;
    }

    const validationResults = Object.keys(formFieldConfig).map((fieldName) => validateField(fieldName, true));
    const hasInvalidField = validationResults.some((result) => !result.isValid);

    if (hasInvalidField) {
      showFormStatus("Please correct the highlighted fields and try again.", "error");
      return;
    }

    const payload = {
      name: sanitizeFieldValue("name", true),
      businessType: sanitizeFieldValue("businessType", true),
      phone: sanitizeFieldValue("phone", true),
      websiteNeed: sanitizeFieldValue("websiteNeed", true),
      budget: sanitizeFieldValue("budget", true),
      message: sanitizeFieldValue("message", true),
    };

    setSubmitLoading(true);

    try {
      await wait(prefersReducedMotion ? 80 : 650);

      const whatsappLink = buildWhatsAppLink(payload);
      localStorage.setItem(SUBMIT_THROTTLE_KEY, String(Date.now()));
      localStorage.setItem(
        LAST_LEAD_KEY,
        JSON.stringify({
          ...payload,
          savedAt: new Date().toISOString(),
        })
      );

      showFormStatus(
        `Thanks, ${payload.name}. WhatsApp will open with your project details.`,
        "success"
      );

      window.location.href = whatsappLink;
      dom.form?.reset();
      Object.values(dom.fields).forEach((field) => {
        if (field) {
          field.dataset.touched = "false";
          setFieldError(field, "", false);
        }
      });
      setFormStart();
    } catch (error) {
      showFormStatus(
        "Something went wrong while preparing your message. Please contact CodebyRC on WhatsApp directly.",
        "error"
      );
      console.error(error);
    } finally {
      setSubmitLoading(false);
    }
  }

  function buildWhatsAppLink(payload) {
    const message = encodeURIComponent(
      [
        "Hello CodebyRC,",
        "",
        "I want to discuss a website for my business.",
        "",
        `Name: ${payload.name}`,
        `Business Type: ${payload.businessType}`,
        `Phone / WhatsApp: ${payload.phone}`,
        `Website Need: ${payload.websiteNeed}`,
        `Budget Range: ${payload.budget}`,
        "",
        "Project Details:",
        payload.message,
      ].join("\n")
    );

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  }

  function injectStructuredData() {
    const schema = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "CodebyRC",
      url: SITE_URL,
      image: "https://codebyrc.com/assets/og-cover.jpg",
      jobTitle: "Freelance Website Developer for Small Businesses",
      description:
        "CodebyRC builds fast, mobile-friendly websites for coaching centers, clinics, schools, shops, startups, and personal brands.",
      email: `mailto:${CONTACT_EMAIL}`,
      telephone: CONTACT_PHONE,
      knowsAbout: [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Responsive Web Design",
        "Small Business Websites",
        "Clinic Website Design",
        "Coaching Center Website Design",
      ],
      sameAs: [
        "https://www.linkedin.com/in/codebyrc",
        "https://x.com/codebyrc",
      ],
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    document.head.append(script);
  }

  function wait(duration) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, duration);
    });
  }

  init();
})();
