/**
 * TargetCursor — ванильная адаптация React Bits / GSAP-компонента
 * для сайта «Старый город».
 */
(function (window, document) {
  "use strict";

  var DEFAULTS = {
    targetSelector:
      "a, button, .btn, input, select, textarea, summary, .direction-card, .crane-card, .product-card, .review-card, .circular-gallery__card, .menu-toggle, .faq-item summary, .checkbox",
    spinDuration: 2,
    hideDefaultCursor: true,
    hoverDuration: 0.2,
    parallaxOn: true,
    cursorColor: "#ffffff",
    cursorColorOnTarget: "#ffb800",
    borderWidth: 3,
    cornerSize: 12
  };

  function isMobileDevice() {
    var hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    var small = window.innerWidth <= 768;
    var ua = (navigator.userAgent || navigator.vendor || "").toLowerCase();
    var mobileUa = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);
    return (hasTouch && small) || mobileUa;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function getContainingBlock(element) {
    var node = element && element.parentElement;
    while (node && node !== document.documentElement) {
      var style = getComputedStyle(node);
      if (
        style.transform !== "none" ||
        style.perspective !== "none" ||
        style.filter !== "none" ||
        style.willChange.includes("transform") ||
        style.willChange.includes("perspective") ||
        style.willChange.includes("filter") ||
        /paint|layout|strict|content/.test(style.contain)
      ) {
        return node;
      }
      node = node.parentElement;
    }
    return null;
  }

  function getContainingBlockOffset(block) {
    if (!block) return { x: 0, y: 0 };
    var rect = block.getBoundingClientRect();
    return { x: rect.left + block.clientLeft, y: rect.top + block.clientTop };
  }

  function mergeOptions(options) {
    var out = {};
    var key;
    for (key in DEFAULTS) out[key] = DEFAULTS[key];
    if (options) {
      for (key in options) {
        if (Object.prototype.hasOwnProperty.call(options, key) && options[key] != null) {
          out[key] = options[key];
        }
      }
    }
    return out;
  }

  function createCursorDom(color) {
    var wrapper = document.createElement("div");
    wrapper.className = "target-cursor-wrapper";
    wrapper.setAttribute("aria-hidden", "true");
    wrapper.innerHTML =
      '<div class="target-cursor-dot" style="background-color:' +
      color +
      '"></div>' +
      '<div class="target-cursor-corner corner-tl" style="border-color:' +
      color +
      '"></div>' +
      '<div class="target-cursor-corner corner-tr" style="border-color:' +
      color +
      '"></div>' +
      '<div class="target-cursor-corner corner-br" style="border-color:' +
      color +
      '"></div>' +
      '<div class="target-cursor-corner corner-bl" style="border-color:' +
      color +
      '"></div>';
    document.body.appendChild(wrapper);
    return wrapper;
  }

  function initTargetCursor(userOptions) {
    if (typeof window.gsap === "undefined") {
      console.warn("[TargetCursor] GSAP не загружен");
      return null;
    }
    if (isMobileDevice() || prefersReducedMotion()) {
      return null;
    }

    var gsap = window.gsap;
    var opts = mergeOptions(userOptions);
    var cursor = createCursorDom(opts.cursorColor);
    var corners = cursor.querySelectorAll(".target-cursor-corner");
    var dot = cursor.querySelector(".target-cursor-dot");
    var containingBlock = getContainingBlock(cursor);
    var spinTl = null;
    var activeTarget = null;
    var currentLeaveHandler = null;
    var resumeTimeout = null;
    var targetCornerPositions = null;
    var isActive = false;
    var activeStrength = { current: 0 };
    var originalCursor = document.body.style.cursor;

    if (opts.hideDefaultCursor) {
      document.body.classList.add("has-target-cursor");
      document.body.style.cursor = "none";
    }

    function getOffset() {
      return getContainingBlockOffset(containingBlock);
    }

    function moveCursor(x, y) {
      var offset = getOffset();
      gsap.to(cursor, {
        x: x - offset.x,
        y: y - offset.y,
        duration: 0.1,
        ease: "power3.out"
      });
    }

    function cleanupTarget(target) {
      if (currentLeaveHandler && target) {
        target.removeEventListener("mouseleave", currentLeaveHandler);
      }
      currentLeaveHandler = null;
    }

    function createSpinTimeline() {
      if (spinTl) spinTl.kill();
      spinTl = gsap
        .timeline({ repeat: -1 })
        .to(cursor, { rotation: "+=360", duration: opts.spinDuration, ease: "none" });
    }

    var tickerFn = function () {
      if (!targetCornerPositions || !corners.length) return;
      var strength = activeStrength.current;
      if (strength === 0) return;

      var cursorX = gsap.getProperty(cursor, "x");
      var cursorY = gsap.getProperty(cursor, "y");

      Array.prototype.forEach.call(corners, function (corner, i) {
        var currentX = gsap.getProperty(corner, "x");
        var currentY = gsap.getProperty(corner, "y");
        var targetX = targetCornerPositions[i].x - cursorX;
        var targetY = targetCornerPositions[i].y - cursorY;
        var finalX = currentX + (targetX - currentX) * strength;
        var finalY = currentY + (targetY - currentY) * strength;
        var duration = strength >= 0.99 ? (opts.parallaxOn ? 0.2 : 0) : 0.05;
        gsap.to(corner, {
          x: finalX,
          y: finalY,
          duration: duration,
          ease: duration === 0 ? "none" : "power1.out",
          overwrite: "auto"
        });
      });
    };

    var initialOffset = getOffset();
    gsap.set(cursor, {
      xPercent: -50,
      yPercent: -50,
      x: window.innerWidth / 2 - initialOffset.x,
      y: window.innerHeight / 2 - initialOffset.y
    });
    createSpinTimeline();

    function moveHandler(e) {
      moveCursor(e.clientX, e.clientY);
    }

    function scrollHandler() {
      if (!activeTarget) return;
      var offset = getOffset();
      var mouseX = gsap.getProperty(cursor, "x") + offset.x;
      var mouseY = gsap.getProperty(cursor, "y") + offset.y;
      var under = document.elementFromPoint(mouseX, mouseY);
      var stillOver =
        under &&
        (under === activeTarget ||
          (under.closest && under.closest(opts.targetSelector) === activeTarget));
      if (!stillOver && currentLeaveHandler) currentLeaveHandler();
    }

    function mouseDownHandler() {
      if (!dot) return;
      gsap.to(dot, { scale: 0.7, duration: 0.3 });
      gsap.to(cursor, { scale: 0.9, duration: 0.2 });
    }

    function mouseUpHandler() {
      if (!dot) return;
      gsap.to(dot, { scale: 1, duration: 0.3 });
      gsap.to(cursor, { scale: 1, duration: 0.2 });
    }

    function enterHandler(e) {
      var current = e.target;
      var target = null;
      while (current && current !== document.body) {
        if (current.matches && current.matches(opts.targetSelector)) {
          target = current;
          break;
        }
        current = current.parentElement;
      }
      if (!target || activeTarget === target) return;

      if (activeTarget) cleanupTarget(activeTarget);
      if (resumeTimeout) {
        clearTimeout(resumeTimeout);
        resumeTimeout = null;
      }

      activeTarget = target;
      Array.prototype.forEach.call(corners, function (corner) {
        gsap.killTweensOf(corner, "x,y");
      });
      gsap.killTweensOf(cursor, "rotation");
      if (spinTl) spinTl.pause();
      gsap.set(cursor, { rotation: 0 });

      if (opts.cursorColorOnTarget) {
        gsap.to(corners, {
          borderColor: opts.cursorColorOnTarget,
          duration: 0.15,
          ease: "power2.out"
        });
        if (dot) {
          gsap.to(dot, {
            backgroundColor: opts.cursorColorOnTarget,
            duration: 0.15,
            ease: "power2.out"
          });
        }
      }

      var rect = target.getBoundingClientRect();
      var offset = getOffset();
      var cursorX = gsap.getProperty(cursor, "x");
      var cursorY = gsap.getProperty(cursor, "y");
      var bw = opts.borderWidth;
      var cs = opts.cornerSize;

      targetCornerPositions = [
        { x: rect.left - bw - offset.x, y: rect.top - bw - offset.y },
        { x: rect.right + bw - cs - offset.x, y: rect.top - bw - offset.y },
        { x: rect.right + bw - cs - offset.x, y: rect.bottom + bw - cs - offset.y },
        { x: rect.left - bw - offset.x, y: rect.bottom + bw - cs - offset.y }
      ];

      isActive = true;
      gsap.ticker.add(tickerFn);
      gsap.to(activeStrength, {
        current: 1,
        duration: opts.hoverDuration,
        ease: "power2.out"
      });

      Array.prototype.forEach.call(corners, function (corner, i) {
        gsap.to(corner, {
          x: targetCornerPositions[i].x - cursorX,
          y: targetCornerPositions[i].y - cursorY,
          duration: 0.2,
          ease: "power2.out"
        });
      });

      function leaveHandler() {
        gsap.ticker.remove(tickerFn);
        isActive = false;
        targetCornerPositions = null;
        gsap.set(activeStrength, { current: 0, overwrite: true });
        activeTarget = null;

        if (opts.cursorColorOnTarget) {
          gsap.to(corners, {
            borderColor: opts.cursorColor,
            duration: 0.15,
            ease: "power2.out"
          });
          if (dot) {
            gsap.to(dot, {
              backgroundColor: opts.cursorColor,
              duration: 0.15,
              ease: "power2.out"
            });
          }
        }

        Array.prototype.forEach.call(corners, function (corner) {
          gsap.killTweensOf(corner, "x,y");
        });

        var positions = [
          { x: -cs * 1.5, y: -cs * 1.5 },
          { x: cs * 0.5, y: -cs * 1.5 },
          { x: cs * 0.5, y: cs * 0.5 },
          { x: -cs * 1.5, y: cs * 0.5 }
        ];
        var tl = gsap.timeline();
        Array.prototype.forEach.call(corners, function (corner, index) {
          tl.to(
            corner,
            {
              x: positions[index].x,
              y: positions[index].y,
              duration: 0.3,
              ease: "power3.out"
            },
            0
          );
        });

        resumeTimeout = setTimeout(function () {
          if (!activeTarget && spinTl) {
            var currentRotation = gsap.getProperty(cursor, "rotation");
            var normalizedRotation = currentRotation % 360;
            spinTl.kill();
            spinTl = gsap
              .timeline({ repeat: -1 })
              .to(cursor, { rotation: "+=360", duration: opts.spinDuration, ease: "none" });
            gsap.to(cursor, {
              rotation: normalizedRotation + 360,
              duration: opts.spinDuration * (1 - normalizedRotation / 360),
              ease: "none",
              onComplete: function () {
                if (spinTl) spinTl.restart();
              }
            });
          }
          resumeTimeout = null;
        }, 50);

        cleanupTarget(target);
      }

      currentLeaveHandler = leaveHandler;
      target.addEventListener("mouseleave", leaveHandler);
    }

    function resizeHandler() {
      containingBlock = getContainingBlock(cursor);
    }

    window.addEventListener("mousemove", moveHandler);
    window.addEventListener("mouseover", enterHandler, { passive: true });
    window.addEventListener("scroll", scrollHandler, { passive: true });
    window.addEventListener("resize", resizeHandler);
    window.addEventListener("mousedown", mouseDownHandler);
    window.addEventListener("mouseup", mouseUpHandler);

    return function destroy() {
      gsap.ticker.remove(tickerFn);
      window.removeEventListener("mousemove", moveHandler);
      window.removeEventListener("mouseover", enterHandler);
      window.removeEventListener("scroll", scrollHandler);
      window.removeEventListener("resize", resizeHandler);
      window.removeEventListener("mousedown", mouseDownHandler);
      window.removeEventListener("mouseup", mouseUpHandler);
      if (activeTarget) cleanupTarget(activeTarget);
      if (spinTl) spinTl.kill();
      document.body.style.cursor = originalCursor;
      document.body.classList.remove("has-target-cursor");
      if (cursor && cursor.parentNode) cursor.parentNode.removeChild(cursor);
    };
  }

  window.STARY_GOROD_TARGET_CURSOR = {
    init: initTargetCursor,
    defaults: DEFAULTS
  };
})(window, document);
