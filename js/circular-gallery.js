/**
 * CircularGallery — ванильная адаптация React-компонента
 * для блока «Популярные модели» сайта «Старый город».
 */
(function (window, document) {
  "use strict";

  function prefersReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function isMobileViewport() {
    return window.matchMedia && window.matchMedia("(max-width: 767px)").matches;
  }

  function CircularGallery(root, items, options) {
    this.root = root;
    this.items = items || [];
    this.options = options || {};
    this.rotation = 0;
    this.isScrolling = false;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartRotation = 0;
    this.scrollTimeout = null;
    this.rafId = null;
    this.autoRotateSpeed = this.options.autoRotateSpeed || 0.025;
    this.boundOnScroll = this.onScroll.bind(this);
    this.boundOnResize = this.onResize.bind(this);
    this.boundPointerDown = this.onPointerDown.bind(this);
    this.boundPointerMove = this.onPointerMove.bind(this);
    this.boundPointerUp = this.onPointerUp.bind(this);

    this.render();
    this.bind();
    this.update();
    this.startAutoRotate();
  }

  CircularGallery.prototype.getRadius = function () {
    if (typeof this.options.radius === "number") return this.options.radius;
    var width = this.root.clientWidth || window.innerWidth;
    if (width < 560) return Math.min(220, width * 0.42);
    if (width < 900) return Math.min(360, width * 0.4);
    return Math.min(560, width * 0.38);
  };

  CircularGallery.prototype.render = function () {
    var anglePerItem = 360 / Math.max(this.items.length, 1);
    var cards = this.items
      .map(function (item, i) {
        return (
          '<a class="circular-gallery__card" href="' +
          item.href +
          '" role="group" aria-label="' +
          item.title +
          '" data-index="' +
          i +
          '" style="--item-angle:' +
          i * anglePerItem +
          'deg">' +
          '<div class="circular-gallery__media">' +
          item.media +
          '<div class="circular-gallery__badges">' +
          item.badges +
          "</div>" +
          "</div>" +
          '<div class="circular-gallery__caption">' +
          "<h3>" +
          item.title +
          "</h3>" +
          "<em>" +
          item.subtitle +
          "</em>" +
          '<p class="circular-gallery__meta">' +
          item.meta +
          "</p>" +
          "</div>" +
          "</a>"
        );
      })
      .join("");

    this.root.innerHTML =
      '<div class="circular-gallery__stage">' +
      '<div class="circular-gallery__ring">' +
      cards +
      "</div>" +
      "</div>";

    this.ring = this.root.querySelector(".circular-gallery__ring");
    this.cards = Array.prototype.slice.call(
      this.root.querySelectorAll(".circular-gallery__card")
    );
  };

  CircularGallery.prototype.bind = function () {
    window.addEventListener("scroll", this.boundOnScroll, { passive: true });
    window.addEventListener("resize", this.boundOnResize, { passive: true });
    this.root.addEventListener("pointerdown", this.boundPointerDown);
    window.addEventListener("pointermove", this.boundPointerMove);
    window.addEventListener("pointerup", this.boundPointerUp);
    window.addEventListener("pointercancel", this.boundPointerUp);
  };

  CircularGallery.prototype.destroy = function () {
    window.removeEventListener("scroll", this.boundOnScroll);
    window.removeEventListener("resize", this.boundOnResize);
    this.root.removeEventListener("pointerdown", this.boundPointerDown);
    window.removeEventListener("pointermove", this.boundPointerMove);
    window.removeEventListener("pointerup", this.boundPointerUp);
    window.removeEventListener("pointercancel", this.boundPointerUp);
    if (this.scrollTimeout) clearTimeout(this.scrollTimeout);
    if (this.rafId) cancelAnimationFrame(this.rafId);
  };

  CircularGallery.prototype.getSectionProgress = function () {
    var section = this.root.closest(".circular-gallery-track") || this.root;
    var rect = section.getBoundingClientRect();
    var scrollable = Math.max(section.offsetHeight - window.innerHeight, 1);
    var traveled = -rect.top;
    return Math.min(1, Math.max(0, traveled / scrollable));
  };

  CircularGallery.prototype.onScroll = function () {
    var self = this;
    var section = this.root.closest(".circular-gallery-track") || this.root;
    var rect = section.getBoundingClientRect();
    var intersecting = rect.bottom > 0 && rect.top < window.innerHeight;
    if (!intersecting) return;

    this.isScrolling = true;
    if (this.scrollTimeout) clearTimeout(this.scrollTimeout);

    var progress = this.getSectionProgress();
    this.rotation = progress * 360;
    this.update();

    this.scrollTimeout = setTimeout(function () {
      self.isScrolling = false;
    }, 160);
  };

  CircularGallery.prototype.onResize = function () {
    this.update();
  };

  CircularGallery.prototype.onPointerDown = function (e) {
    if (e.button != null && e.button !== 0) return;
    if (e.target.closest && e.target.closest("a") && e.pointerType === "mouse") {
      // allow click; still track slight drag
    }
    this.isDragging = true;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.dragStartRotation = this.rotation;
    this.root.classList.add("is-dragging");
    try {
      this.root.setPointerCapture(e.pointerId);
    } catch (err) {}
  };

  CircularGallery.prototype.onPointerMove = function (e) {
    if (!this.isDragging) return;
    var dx = e.clientX - this.dragStartX;
    if (Math.abs(dx) > 4) this.dragMoved = true;
    this.isScrolling = true;
    this.rotation = this.dragStartRotation + dx * 0.22;
    this.update();
  };

  CircularGallery.prototype.onPointerUp = function (e) {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.root.classList.remove("is-dragging");
    var self = this;
    if (this.dragMoved) {
      e.preventDefault();
      this.root.querySelectorAll("a").forEach(function (link) {
        link.style.pointerEvents = "none";
      });
      setTimeout(function () {
        self.root.querySelectorAll("a").forEach(function (link) {
          link.style.pointerEvents = "";
        });
      }, 0);
    }
    setTimeout(function () {
      self.isScrolling = false;
    }, 180);
  };

  CircularGallery.prototype.startAutoRotate = function () {
    var self = this;
    function tick() {
      if (!self.isScrolling && !self.isDragging && !document.hidden) {
        var rect = self.root.getBoundingClientRect();
        var visible = rect.bottom > 80 && rect.top < window.innerHeight - 80;
        if (visible) {
          self.rotation += self.autoRotateSpeed;
          self.update();
        }
      }
      self.rafId = requestAnimationFrame(tick);
    }
    this.rafId = requestAnimationFrame(tick);
  };

  CircularGallery.prototype.update = function () {
    if (!this.ring) return;
    var radius = this.getRadius();
    var anglePerItem = 360 / Math.max(this.items.length, 1);
    var rotation = this.rotation;

    this.ring.style.transform = "rotateY(" + rotation + "deg)";

    this.cards.forEach(function (card, i) {
      var itemAngle = i * anglePerItem;
      card.style.transform =
        "rotateY(" + itemAngle + "deg) translateZ(" + radius + "px)";

      var totalRotation = ((rotation % 360) + 360) % 360;
      var relativeAngle = (itemAngle + totalRotation + 360) % 360;
      var normalizedAngle = Math.abs(
        relativeAngle > 180 ? 360 - relativeAngle : relativeAngle
      );
      var opacity = Math.max(0.28, 1 - normalizedAngle / 180);
      card.style.opacity = String(opacity);
    });
  };

  window.StaryGorodCircularGallery = CircularGallery;
  window.StaryGorodCircularGallery.prefersReducedMotion = prefersReducedMotion;
  window.StaryGorodCircularGallery.isMobileViewport = isMobileViewport;
})(window, document);
