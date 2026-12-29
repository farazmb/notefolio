/* =========================================================
   NOTEFOLIO
   Central Animation & Interaction Engine
   Powered by Motion
   ========================================================= */

import { animate, inView } from "motion";


/* =========================================================
   1. CONFIGURATION
   ========================================================= */

const CONFIG = {
  duration: {
    fast: 0.18,
    normal: 0.32,
    smooth: 0.55,
  },

  easing: [0.2, 0.75, 0.25, 1],

  selectors: {
    header: ".site-header",
    hero: ".hero-content",
    heroCard: ".hero-tool-card",

    cards: [
      ".tool-card",
      ".pattern-card",
      ".currency-card",
      ".step-card",
    ].join(", "),

    results: ".result-panel",

    faq: ".faq-item",

    navigation: ".mobile-navigation",
  },
};

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

const finePointer = window.matchMedia(
  "(hover: hover) and (pointer: fine)"
);

const activeAnimations = new Map();

let initialized = false;


/* =========================================================
   2. SAFE ANIMATION HELPER

   All animations are optional enhancements.
   Existing forms, results and navigation remain independent.
   ========================================================= */

function playAnimation(element, keyframes, options = {}) {
  if (!element || reducedMotion.matches) {
    return null;
  }

  const existing = activeAnimations.get(element);

  if (existing) {
    existing.stop();
    activeAnimations.delete(element);
  }

  element.classList.add("motion-active");

  try {
    const animation = animate(
      element,
      keyframes,
      {
        duration: CONFIG.duration.normal,
        ease: CONFIG.easing,
        ...options,
      }
    );

    activeAnimations.set(element, animation);

    Promise.resolve(animation)
      .catch(() => {})
      .finally(() => {
        if (activeAnimations.get(element) === animation) {
          activeAnimations.delete(element);
          element.classList.remove("motion-active");
        }
      });

    return animation;

  } catch {
    element.classList.remove("motion-active");

    return null;
  }
}


/* =========================================================
   3. HEADER SCROLL EFFECT

   Adds depth to the glass navigation when scrolling.
   ========================================================= */

function initializeHeader() {
  const header = document.querySelector(
    CONFIG.selectors.header
  );

  if (!header) return;

  let scheduled = false;

  function updateHeader() {
    header.classList.toggle(
      "is-scrolled",
      window.scrollY > 20
    );

    scheduled = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scheduled) return;

      scheduled = true;

      requestAnimationFrame(updateHeader);
    },
    { passive: true }
  );

  window.addEventListener(
    "pageshow",
    updateHeader
  );

  updateHeader();
}


/* =========================================================
   4. HOMEPAGE HERO ENTRANCE

   Subtle editorial motion.
   No loading screen or initially hidden content.
   ========================================================= */

function initializeHero() {
  if (reducedMotion.matches) return;

  const hero = document.querySelector(
    CONFIG.selectors.hero
  );

  if (!hero) return;

  const supportingContent = hero.querySelectorAll(
    ".hero-description, .hero-actions, .hero-benefits"
  );

  supportingContent.forEach((element, index) => {
    playAnimation(
      element,
      {
        opacity: [0.92, 1],
        y: [5, 0],
      },
      {
        duration: CONFIG.duration.smooth,
        delay: index * 0.055,
      }
    );
  });

  /*
   * The main H1 and checker remain immediately visible.
   * This avoids hiding important above-the-fold content.
   */
}


/* =========================================================
   5. SCROLL-TRIGGERED CARD ANIMATIONS

   Cards animate only once when entering the viewport.
   ========================================================= */

function initializeScrollReveal() {
  const cards = Array.from(
    document.querySelectorAll(
      CONFIG.selectors.cards
    )
  );

  if (!cards.length || reducedMotion.matches) {
    return;
  }

  inView(
    cards,

    (card) => {
      if (reducedMotion.matches) return;

      /*
       * Animate opacity without modifying the card's
       * CSS hover transform.
       */

      playAnimation(
        card,
        {
          opacity: [0.88, 1],
        },
        {
          duration: 0.35,
        }
      );

      const cardContent = card.querySelector(
        ".tool-card-top, .pattern-name, .step-number"
      );

      if (cardContent) {
        playAnimation(
          cardContent,
          {
            y: [5, 0],
          },
          {
            duration: 0.35,
          }
        );
      }
    },

    {
      amount: 0.15,
    }
  );
}


/* =========================================================
   6. CURSOR-RESPONSIVE CARD LIGHTING

   The CSS radial gradient follows the pointer.
   Automatically disabled for touch devices.
   ========================================================= */

function initializeCardLighting() {
  if (
    !finePointer.matches ||
    reducedMotion.matches
  ) {
    return;
  }

  const cards = document.querySelectorAll(
    ".tool-card, .pattern-card, .currency-card"
  );

  cards.forEach((card) => {
    let frame = 0;

    card.addEventListener(
      "pointermove",

      (event) => {
        if (
          event.pointerType === "touch" ||
          reducedMotion.matches
        ) {
          return;
        }

        cancelAnimationFrame(frame);

        const clientX = event.clientX;
        const clientY = event.clientY;

        frame = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();

          const x = clientX - rect.left;
          const y = clientY - rect.top;

          card.style.setProperty(
            "--mx",
            `${x}px`
          );

          card.style.setProperty(
            "--my",
            `${y}px`
          );
        });
      },

      { passive: true }
    );

    card.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
    });
  });
}


/* =========================================================
   7. BANKNOTE PREVIEW INTERACTION

   Small physical movement inspired by banknote handling.
   ========================================================= */

function initializeBanknotePreview() {
  if (
    !finePointer.matches ||
    reducedMotion.matches
  ) {
    return;
  }

  const previews = document.querySelectorAll(
    ".note-preview"
  );

  previews.forEach((preview) => {
    preview.addEventListener("pointerenter", () => {
      if (reducedMotion.matches) return;

      playAnimation(
        preview,
        {
          y: -3,
        },
        {
          duration: 0.25,
        }
      );
    });

    preview.addEventListener("pointerleave", () => {
      preview.style.removeProperty("transform");

      playAnimation(
        preview,
        {
          y: 0,
        },
        {
          duration: 0.28,
        }
      );
    });
  });
}


/* =========================================================
   8. DYNAMIC RESULT ANIMATIONS

   Watches existing result containers without modifying
   any banknote identification or calculation logic.
   ========================================================= */

function initializeResultAnimations() {
  const results = document.querySelectorAll(
    CONFIG.selectors.results
  );

  results.forEach((result) => {
    let previousContent =
      result.textContent?.trim() || "";

    let previousHidden = result.hidden;

    const observer = new MutationObserver(() => {
      const currentContent =
        result.textContent?.trim() || "";

      const currentHidden = result.hidden;

      const changed =
        currentContent !== previousContent ||
        currentHidden !== previousHidden;

      previousContent = currentContent;
      previousHidden = currentHidden;

      if (
        !changed ||
        !currentContent ||
        currentHidden ||
        reducedMotion.matches
      ) {
        return;
      }

      // Do not animate containers hidden through CSS.
      if (!result.getClientRects().length) {
        return;
      }

      playAnimation(
        result,

        {
          opacity: [0.88, 1],
          y: [5, 0],
        },

        {
          duration: 0.24,
        }
      );
    });

    observer.observe(
      result,

      {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,

        attributeFilter: [
          "hidden",
          "class",
        ],
      }
    );
  });
}


/* =========================================================
   9. FAQ ACCORDION ANIMATIONS

   Preserves native HTML details/summary accessibility.
   ========================================================= */

function initializeFAQ() {
  const items = document.querySelectorAll(
    CONFIG.selectors.faq
  );

  items.forEach((item) => {
    if (!(item instanceof HTMLDetailsElement)) {
      return;
    }

    item.addEventListener("toggle", () => {
      if (
        !item.open ||
        reducedMotion.matches
      ) {
        return;
      }

      const content = Array.from(
        item.children
      ).filter(
        (child) => child.tagName !== "SUMMARY"
      );

      content.forEach((element) => {
        playAnimation(
          element,

          {
            opacity: [0.85, 1],
            y: [4, 0],
          },

          {
            duration: 0.23,
          }
        );
      });
    });
  });
}


/* =========================================================
   10. MOBILE NAVIGATION

   Enhances current native navigation.
   No custom menu framework required.
   ========================================================= */

function initializeMobileNavigation() {
  const navigation = document.querySelector(
    CONFIG.selectors.navigation
  );

  if (
    !navigation ||
    !(navigation instanceof HTMLDetailsElement)
  ) {
    return;
  }

  const menu = navigation.querySelector("nav");

  navigation.addEventListener("toggle", () => {
    if (
      !navigation.open ||
      !menu ||
      reducedMotion.matches
    ) {
      return;
    }

    playAnimation(
      menu,

      {
        opacity: [0.85, 1],
        y: [-5, 0],
      },

      {
        duration: 0.2,
      }
    );
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.open = false;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      navigation.open
    ) {
      navigation.open = false;

      navigation
        .querySelector("summary")
        ?.focus();
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (
      navigation.open &&
      event.target instanceof Node &&
      !navigation.contains(event.target)
    ) {
      navigation.open = false;
    }
  });
}


/* =========================================================
   11. REDUCED MOTION PREFERENCE

   Responds if accessibility settings change while
   the website is open.
   ========================================================= */

function initializeAccessibility() {
  reducedMotion.addEventListener("change", (event) => {
    if (!event.matches) return;

    activeAnimations.forEach(
      (animation, element) => {
        animation.stop();

        element.classList.remove(
          "motion-active"
        );

        element.style.removeProperty(
          "opacity"
        );

        element.style.removeProperty(
          "transform"
        );

        element.style.removeProperty(
          "translate"
        );
      }
    );

    activeAnimations.clear();
  });
}


/* =========================================================
   12. INITIALIZATION
   ========================================================= */

function initializeNoteFolio() {
  if (initialized) return;

  initialized = true;

  initializeHeader();

  initializeHero();

  initializeScrollReveal();

  initializeCardLighting();

  initializeBanknotePreview();

  initializeResultAnimations();

  initializeFAQ();

  initializeMobileNavigation();

  initializeAccessibility();
}


/* =========================================================
   13. START ENGINE
   ========================================================= */

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",

    initializeNoteFolio,

    { once: true }
  );

} else {
  initializeNoteFolio();
}