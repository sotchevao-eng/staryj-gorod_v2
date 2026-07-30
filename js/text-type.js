/**
 * TextType — ванильная адаптация React/GSAP-компонента
 * для статического сайта «Старый город».
 */
(function (window) {
  "use strict";

  function prefersReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function parseTexts(el) {
    const raw = el.getAttribute("data-texts");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      } catch (e) {
        /* fallback below */
      }
    }
    const single = el.getAttribute("data-text");
    if (single) return [single];
    const fallback = el.getAttribute("aria-label") || el.textContent.trim();
    return fallback ? [fallback] : ["Аренда и продажа башенных кранов"];
  }

  function initTextType(el) {
    const content = el.querySelector(".text-type__content");
    const cursor = el.querySelector(".text-type__cursor");
    if (!content) return;

    const texts = parseTexts(el);
    const typingSpeed = Number(el.getAttribute("data-typing-speed") || 75);
    const deletingSpeed = Number(el.getAttribute("data-deleting-speed") || 40);
    const pauseDuration = Number(el.getAttribute("data-pause") || 1800);
    const initialDelay = Number(el.getAttribute("data-initial-delay") || 600);
    const loop = el.getAttribute("data-loop") !== "false";

    if (prefersReducedMotion()) {
      content.textContent = texts[0];
      if (cursor) cursor.classList.add("text-type__cursor--hidden");
      el.classList.add("is-ready");
      return;
    }

    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timer = null;
    let started = false;

    function clear() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    }

    function setCursorTyping(active) {
      if (!cursor) return;
      cursor.classList.toggle("text-type__cursor--typing", active);
    }

    function tick() {
      const current = texts[textIndex];

      if (isDeleting) {
        content.textContent = current.slice(0, charIndex - 1);
        charIndex -= 1;
        setCursorTyping(true);

        if (charIndex <= 0) {
          isDeleting = false;
          textIndex = (textIndex + 1) % texts.length;
          timer = setTimeout(tick, typingSpeed + 120);
          return;
        }

        timer = setTimeout(tick, deletingSpeed);
        return;
      }

      content.textContent = current.slice(0, charIndex + 1);
      charIndex += 1;
      setCursorTyping(true);

      if (charIndex >= current.length) {
        setCursorTyping(false);
        if (!loop && textIndex === texts.length - 1) {
          el.classList.add("is-complete");
          return;
        }
        timer = setTimeout(function () {
          isDeleting = true;
          tick();
        }, pauseDuration);
        return;
      }

      timer = setTimeout(tick, typingSpeed);
    }

    function start() {
      if (started) return;
      started = true;
      el.classList.add("is-ready");
      timer = setTimeout(tick, initialDelay);
    }

    const hero = el.closest(".hero");
    if (hero && !hero.classList.contains("is-drawn")) {
      const observer = new MutationObserver(function () {
        if (hero.classList.contains("is-drawn")) {
          observer.disconnect();
          start();
        }
      });
      observer.observe(hero, { attributes: true, attributeFilter: ["class"] });
      setTimeout(start, initialDelay + 800);
    } else {
      start();
    }

    el._textTypeDestroy = clear;
  }

  function setupTextType() {
    document.querySelectorAll("[data-text-type]").forEach(initTextType);
  }

  window.STARY_GOROD_TEXT_TYPE = { setup: setupTextType, init: initTextType };
})(window);
