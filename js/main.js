(function () {
  "use strict";

  const CONTACTS = window.STARY_GOROD_CONTACTS || {};
  const CRANES = window.STARY_GOROD_CRANES || [];

  function formatPrice(crane) {
    if (crane.priceOnRequest || crane.price == null) return "По запросу";
    return (
      new Intl.NumberFormat("ru-RU").format(crane.price) + " ₽"
    );
  }

  function formatSpec(value, unit) {
    if (value == null || value === "") return "По запросу";
    var text = String(value).replace(".", ",");
    return unit ? text + " " + unit : text;
  }

  function dealLabel(dealType) {
    if (dealType === "rent") return "Аренда";
    if (dealType === "sale") return "Продажа";
    return "Аренда / продажа";
  }

  function conditionLabel(condition) {
    return condition === "new" ? "Новый" : "Б/у";
  }

  function craneSvg() {
    return `
      <svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M40 140h160" stroke="#ffb800" stroke-width="2"/>
        <path d="M70 140V48h8v92" stroke="#fff" stroke-width="3"/>
        <path d="M74 48h110" stroke="#ffb800" stroke-width="3"/>
        <path d="M184 48v20" stroke="#fff" stroke-width="2"/>
        <path d="M184 68h-10v8h20v-8h-10z" fill="#ffb800"/>
        <path d="M74 70l20 20M74 90l30 30M74 110l18 18" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
        <circle cx="74" cy="48" r="5" fill="#ffb800"/>
        <path d="M50 140l20-20h20l-10 20" fill="rgba(255,255,255,.12)" stroke="#fff" stroke-width="1.5"/>
      </svg>`;
  }

  function mediaBlock(crane) {
    if (crane.imageUrl) {
      return (
        '<img class="crane-card__image" src="' +
        crane.imageUrl +
        '" alt="' +
        (crane.imageAlt || crane.brand + " " + crane.name) +
        '" loading="lazy" width="800" height="600">'
      );
    }
    return craneSvg();
  }

  function renderCraneCard(crane, index) {
    const href = "crane.html?slug=" + encodeURIComponent(crane.slug);
    const delay = (index % 6) + 1;
    return `
      <article class="crane-card" data-reveal data-reveal-delay="${delay}" data-deal="${crane.dealType}" data-condition="${crane.condition}" data-brand="${crane.brand}">
        <div class="crane-card__media">
          ${mediaBlock(crane)}
          <div class="crane-card__badges">
            <span class="badge badge--yellow">${dealLabel(crane.dealType)}</span>
            <span class="badge badge--dark">${conditionLabel(crane.condition)}</span>
          </div>
        </div>
        <div class="crane-card__body">
          <div>
            <div class="crane-card__brand">${crane.brand}</div>
            <h3>${crane.name}</h3>
          </div>
          <div class="crane-card__price">${formatPrice(crane)}</div>
          <dl class="specs-mini">
            <div>
              <dt>Грузоподъёмность</dt>
              <dd>${formatSpec(crane.maxCapacityTons, "т")}</dd>
            </div>
            <div>
              <dt>Стрела</dt>
              <dd>${formatSpec(crane.jibLengthMeters, "м")}</dd>
            </div>
            <div>
              <dt>На конце стрелы</dt>
              <dd>${formatSpec(crane.tipCapacityTons, "т")}</dd>
            </div>
            <div>
              <dt>Высота</dt>
              <dd>${formatSpec(crane.freeStandingHeightMeters, "м")}</dd>
            </div>
          </dl>
          <div class="crane-card__actions">
            <a class="btn btn--outline" href="${href}">Подробнее</a>
            <a class="btn btn--primary" href="podbor-krana.html?model=${encodeURIComponent(crane.brand + " " + crane.name)}">Запросить расчёт</a>
          </div>
        </div>
      </article>`;
  }

  function formatYears(crane) {
    if (crane.yearFrom != null && crane.yearTo != null) {
      return crane.yearFrom + "–" + crane.yearTo;
    }
    if (crane.yearFrom != null) return String(crane.yearFrom);
    return null;
  }

  function productSpecs(crane) {
    if (crane.dealType === "sale") {
      var fifth =
        crane.hoistSpeedMetersPerMin != null
          ? {
              n: "05",
              label: "Скорость подъёма",
              value: "до " + formatSpec(crane.hoistSpeedMetersPerMin, "м/мин")
            }
          : formatYears(crane)
            ? { n: "05", label: "Годы выпуска", value: formatYears(crane) }
            : {
                n: "05",
                label: "Секция мачты",
                value: crane.mastSection || "По запросу"
              };

      return [
        { n: "01", label: "Грузоподъёмность", value: formatSpec(crane.maxCapacityTons, "т") },
        { n: "02", label: "Длина стрелы", value: formatSpec(crane.jibLengthMeters, "м") },
        { n: "03", label: "На конце стрелы", value: formatSpec(crane.tipCapacityTons, "т") },
        {
          n: "04",
          label: "Свободная высота",
          value: formatSpec(crane.freeStandingHeightMeters, "м")
        },
        fifth
      ];
    }

    return [
      { n: "01", label: "Грузоподъёмность", value: formatSpec(crane.maxCapacityTons, "т") },
      { n: "02", label: "Максимальный вылет", value: formatSpec(crane.jibLengthMeters, "м") },
      { n: "03", label: "На конце стрелы", value: formatSpec(crane.tipCapacityTons, "т") },
      {
        n: "04",
        label: "Высота крюка",
        sub: "горизонтальная стрела",
        value: formatSpec(
          crane.hookHeightHorizontalMeters != null
            ? crane.hookHeightHorizontalMeters
            : crane.freeStandingHeightMeters,
          "м"
        )
      },
      {
        n: "05",
        label: "Высота крюка",
        sub: "наклонная стрела",
        value: formatSpec(crane.hookHeightInclinedMeters, "м")
      }
    ];
  }

  function renderProductCard(crane, index) {
    const href = "crane.html?slug=" + encodeURIComponent(crane.slug);
    const delay = (index % 6) + 1;
    const quoteHref =
      "podbor-krana.html?model=" +
      encodeURIComponent(crane.brand + " " + crane.name);
    const isSale = crane.dealType === "sale";
    const ctaTitle = isSale
      ? crane.brand + " " + crane.name + " для вашего объекта"
      : "Арендуйте " + crane.brand + " " + crane.name + " для вашего объекта";
    const ctaSub = isSale
      ? "Уточняйте актуальную стоимость и комплектацию у менеджера"
      : "Уточняйте стоимость и наличие у менеджера";
    const priceLine = isSale
      ? '<p class="product-card__price">' + formatPrice(crane) + "</p>"
      : "";
    const stockBadge =
      isSale && crane.availability === "available"
        ? '<span class="badge badge--yellow">В наличии</span>'
        : "";

    const specsHtml = productSpecs(crane)
      .map(function (item) {
        return (
          '<li class="product-card__spec">' +
          '<span class="product-card__hex" aria-hidden="true">' +
          item.n +
          "</span>" +
          '<div class="product-card__spec-text">' +
          '<span class="product-card__spec-label">' +
          item.label +
          (item.sub
            ? '<span class="product-card__spec-sub">' + item.sub + "</span>"
            : "") +
          "</span>" +
          '<strong class="product-card__spec-value">' +
          item.value +
          "</strong>" +
          "</div>" +
          "</li>"
        );
      })
      .join("");

    return `
      <article class="product-card" data-reveal data-reveal-delay="${delay}" data-deal="${crane.dealType}" data-condition="${crane.condition}" data-brand="${crane.brand}">
        <div class="product-card__content">
          <p class="product-card__category">${crane.category || "Башенный кран"}</p>
          <h3 class="product-card__title">
            <span class="product-card__brand">${crane.brand}</span>
            <span class="product-card__model">${crane.name}</span>
          </h3>
          <p class="product-card__tagline">${crane.tagline || "Подберём комплектацию под задачу объекта"}</p>
          ${priceLine}
          <ul class="product-card__specs">${specsHtml}</ul>
          <div class="product-card__cta">
            <div class="product-card__cta-icon" aria-hidden="true">☎</div>
            <div class="product-card__cta-copy">
              <strong>${ctaTitle}</strong>
              <span>${ctaSub}</span>
            </div>
            <div class="product-card__actions">
              <a class="btn btn--primary" href="${quoteHref}">Запросить расчёт</a>
              <a class="btn btn--outline" href="${href}">Подробнее</a>
            </div>
          </div>
          ${crane.note ? '<p class="note-todo">' + crane.note + "</p>" : ""}
        </div>
        <div class="product-card__visual">
          <div class="product-card__visual-frame">
            ${
              crane.imageUrl
                ? '<img src="' +
                  crane.imageUrl +
                  '" alt="' +
                  (crane.imageAlt || crane.brand + " " + crane.name) +
                  '" loading="lazy" width="900" height="700">'
                : craneSvg()
            }
          </div>
          <div class="product-card__badges">
            <span class="badge badge--yellow">${dealLabel(crane.dealType)}</span>
            <span class="badge badge--dark">${conditionLabel(crane.condition)}</span>
            ${stockBadge}
          </div>
        </div>
      </article>`;
  }

  function getCardRenderer(root) {
    return root.getAttribute("data-card-style") === "product"
      ? renderProductCard
      : renderCraneCard;
  }

  function observeReveals(scope) {
    const root = scope || document;
    const nodes = root.querySelectorAll
      ? root.querySelectorAll("[data-reveal]:not(.is-inview)")
      : [];

    if (!nodes.length) return;

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) {
        node.classList.add("is-inview");
      });
      return;
    }

    if (!window.__sgRevealObserver) {
      window.__sgRevealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-inview");
              window.__sgRevealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );
    }

    nodes.forEach(function (node) {
      window.__sgRevealObserver.observe(node);
    });
  }

  function renderGalleryItem(crane) {
    var href = "crane.html?slug=" + encodeURIComponent(crane.slug);
    var title = crane.brand + " " + crane.name;
    var subtitle =
      (crane.category || "Башенный кран") +
      " · " +
      formatSpec(crane.maxCapacityTons, "т");
    var meta =
      dealLabel(crane.dealType) +
      " · " +
      conditionLabel(crane.condition) +
      " · " +
      formatPrice(crane);
    var badges =
      '<span class="badge badge--yellow">' +
      dealLabel(crane.dealType) +
      "</span>" +
      '<span class="badge badge--dark">' +
      conditionLabel(crane.condition) +
      "</span>";
    var media = crane.imageUrl
      ? '<img src="' +
        crane.imageUrl +
        '" alt="' +
        (crane.imageAlt || title) +
        '" loading="lazy" width="600" height="800">'
      : '<div class="circular-gallery__placeholder">' + craneSvg() + "</div>";

    return {
      href: href,
      title: title,
      subtitle: subtitle,
      meta: meta,
      badges: badges,
      media: media
    };
  }

  function mountFeatured() {
    const root = document.querySelector("[data-featured-cranes]");
    if (!root) return;
    const limit = Number(root.getAttribute("data-limit") || 8);
    const featured = CRANES.filter((c) => c.featured).slice(0, limit);

    if (
      root.getAttribute("data-gallery") === "circular" &&
      window.StaryGorodCircularGallery &&
      !window.StaryGorodCircularGallery.prefersReducedMotion()
    ) {
      var items = featured.map(renderGalleryItem);
      root._circularGallery = new window.StaryGorodCircularGallery(root, items, {
        autoRotateSpeed: 0.02
      });
      return;
    }

    root.classList.add("crane-grid");
    root.innerHTML = featured.map(renderCraneCard).join("");
    observeReveals(root);
  }

  function mountCatalog() {
    const root = document.querySelector("[data-catalog]");
    if (!root) return;

    const countEl = document.querySelector("[data-catalog-count]");
    const form = document.querySelector("[data-filter-form]");
    const renderCard = getCardRenderer(root);

    function applyFilters() {
      const params = new URLSearchParams(window.location.search);
      function fieldValue(name) {
        const el = form.querySelector('[name="' + name + '"]');
        return el && !el.disabled ? el.value : el ? el.value : "";
      }

      if (form) {
        const deal = fieldValue("dealType");
        const condition = fieldValue("condition");
        const brand = fieldValue("brand");
        const capacity = fieldValue("capacity");

        if (deal) params.set("deal", deal);
        else params.delete("deal");
        if (condition) params.set("condition", condition);
        else params.delete("condition");
        if (brand) params.set("brand", brand);
        else params.delete("brand");
        if (capacity) params.set("capacity", capacity);
        else params.delete("capacity");

        const next = params.toString();
        const url = next ? "?" + next : window.location.pathname;
        window.history.replaceState({}, "", url);
      }

      const deal = params.get("deal") || "";
      const condition = params.get("condition") || "";
      const brand = params.get("brand") || "";
      const capacity = Number(params.get("capacity") || 0);

      let list = CRANES.slice();
      if (deal) list = list.filter((c) => c.dealType === deal);
      if (condition) list = list.filter((c) => c.condition === condition);
      if (brand) list = list.filter((c) => c.brand === brand);
      if (capacity) {
        list = list.filter(
          (c) => c.maxCapacityTons != null && c.maxCapacityTons >= capacity
        );
      }

      root.innerHTML = list.length
        ? list.map(renderCard).join("")
        : '<p>По выбранным параметрам ничего не найдено. <button type="button" class="btn btn--link" data-reset-filters>Сбросить фильтры</button></p>';

      if (countEl) {
        countEl.innerHTML = "Найдено: <strong>" + list.length + "</strong>";
      }

      observeReveals(root);
    }

    if (form) {
      const params = new URLSearchParams(window.location.search);
      const dealEl = form.querySelector('[name="dealType"]');
      const conditionEl = form.querySelector('[name="condition"]');
      const brandEl = form.querySelector('[name="brand"]');
      const capacityEl = form.querySelector('[name="capacity"]');
      if (dealEl && params.get("deal")) dealEl.value = params.get("deal");
      if (conditionEl && params.get("condition")) conditionEl.value = params.get("condition");
      if (brandEl && params.get("brand")) brandEl.value = params.get("brand");
      if (capacityEl && params.get("capacity")) capacityEl.value = params.get("capacity");

      form.addEventListener("change", applyFilters);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        applyFilters();
      });

      const resetBtn = form.querySelector("[data-reset-filters]");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          form.reset();
          window.history.replaceState({}, "", window.location.pathname);
          applyFilters();
        });
      }
    }

    document.addEventListener("click", function (e) {
      if (e.target.matches("[data-reset-filters]") && form) {
        form.reset();
        window.history.replaceState({}, "", window.location.pathname);
        applyFilters();
      }
    });

    applyFilters();
  }

  function mountCraneDetail() {
    const root = document.querySelector("[data-crane-detail]");
    if (!root) return;

    const slug = new URLSearchParams(window.location.search).get("slug");
    const crane = CRANES.find((c) => c.slug === slug);

    if (!crane) {
      root.innerHTML =
        '<div class="panel"><h2>Модель не найдена</h2><p>Вернитесь в <a href="arenda.html">каталог аренды</a> или <a href="prodazha.html">каталог продажи</a>.</p></div>';
      return;
    }

    document.title = crane.brand + " " + crane.name + " — Старый город";

    const gallery = crane.imageUrl
      ? '<img src="' +
        crane.imageUrl +
        '" alt="' +
        (crane.imageAlt || crane.brand + " " + crane.name) +
        '" width="900" height="700" loading="eager">'
      : craneSvg();

    root.innerHTML = `
      <div class="detail-layout">
        <div>
          <div class="detail-gallery">${gallery}</div>
          <div class="panel mt-2">
            <h2 style="margin-bottom:1rem;font-size:1.25rem;">Характеристики</h2>
            <table class="specs-table">
              <tbody>
                <tr><th>Бренд</th><td>${crane.brand}</td></tr>
                <tr><th>Модель</th><td>${crane.name}</td></tr>
                <tr><th>Категория</th><td>${crane.category || "По запросу"}</td></tr>
                <tr><th>Тип сделки</th><td>${dealLabel(crane.dealType)}</td></tr>
                <tr><th>Состояние</th><td>${conditionLabel(crane.condition)}</td></tr>
                <tr><th>Макс. грузоподъёмность</th><td>${formatSpec(crane.maxCapacityTons, "т")}</td></tr>
                <tr><th>Длина стрелы / вылет</th><td>${formatSpec(crane.jibLengthMeters, "м")}</td></tr>
                <tr><th>Груз на конце стрелы</th><td>${formatSpec(crane.tipCapacityTons, "т")}</td></tr>
                <tr><th>Свободная высота</th><td>${formatSpec(crane.freeStandingHeightMeters, "м")}</td></tr>
                <tr><th>Высота крюка (гориз. стрела)</th><td>${formatSpec(crane.hookHeightHorizontalMeters, "м")}</td></tr>
                <tr><th>Высота крюка (накл. стрела)</th><td>${formatSpec(crane.hookHeightInclinedMeters, "м")}</td></tr>
                <tr><th>Скорость подъёма</th><td>${crane.hoistSpeedMetersPerMin != null ? "до " + formatSpec(crane.hoistSpeedMetersPerMin, "м/мин") : "По запросу"}</td></tr>
                <tr><th>Годы выпуска</th><td>${formatYears(crane) || "По запросу"}</td></tr>
                <tr><th>Секция мачты</th><td>${crane.mastSection || "По запросу"}</td></tr>
              </tbody>
            </table>
            ${crane.note ? '<p class="note-todo">' + crane.note + "</p>" : ""}
          </div>
        </div>
        <aside class="detail-side">
          <div class="price-box">
            <div class="price-box__label">Стоимость</div>
            <div class="price-box__value">${formatPrice(crane)}</div>
            <div class="btn-group" style="flex-direction:column">
              <a class="btn btn--primary btn--full" href="podbor-krana.html?model=${encodeURIComponent(crane.brand + " " + crane.name)}">Запросить коммерческое предложение</a>
              <a class="btn btn--outline btn--full" href="tel:${(CONTACTS.phones && CONTACTS.phones[0] || "").replace(/\s/g, "")}">Позвонить</a>
            </div>
          </div>
          <div class="panel">
            <h3 style="margin-bottom:.75rem;font-size:1rem;">Нужна консультация?</h3>
            <p style="color:var(--text-muted);font-size:.92rem;margin-bottom:1rem;">Подберём комплектацию под объект в Москве, МО и регионах.</p>
            <a class="btn btn--secondary btn--full" href="kontakty.html">Контакты</a>
          </div>
        </aside>
      </div>`;
  }

  function phoneMask(input) {
    input.addEventListener("input", function () {
      let digits = input.value.replace(/\D/g, "");
      if (digits.startsWith("8")) digits = "7" + digits.slice(1);
      if (!digits.startsWith("7")) digits = "7" + digits;
      digits = digits.slice(0, 11);

      const parts = [
        "+7",
        digits.slice(1, 4),
        digits.slice(4, 7),
        digits.slice(7, 9),
        digits.slice(9, 11)
      ].filter(Boolean);

      let result = parts[0] || "+7";
      if (parts[1]) result += " " + parts[1];
      if (parts[2]) result += " " + parts[2];
      if (parts[3]) result += "-" + parts[3];
      if (parts[4]) result += "-" + parts[4];
      input.value = result;
    });
  }

  function setupForms() {
    document.querySelectorAll("input[type='tel']").forEach(phoneMask);

    const modelParam = new URLSearchParams(window.location.search).get("model");
    const modelField = document.querySelector("[name='model']");
    if (modelParam && modelField) modelField.value = modelParam;

    document.querySelectorAll("[data-lead-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        let valid = true;

        form.querySelectorAll("[required]").forEach(function (field) {
          const wrap = field.closest(".field") || field.closest(".checkbox");
          const ok =
            field.type === "checkbox" ? field.checked : Boolean(field.value.trim());

          if (wrap && wrap.classList) {
            wrap.classList.toggle("field--error", !ok);
          }
          if (!ok) valid = false;
        });

        const phone = form.querySelector("input[type='tel']");
        if (phone) {
          const digits = phone.value.replace(/\D/g, "");
          const phoneOk = digits.length === 11;
          const wrap = phone.closest(".field");
          if (wrap) wrap.classList.toggle("field--error", !phoneOk);
          if (!phoneOk) valid = false;
        }

        if (!valid) return;

        const success = form.querySelector(".form-success");
        if (success) success.classList.add("is-visible");
        form.reset();
        if (modelParam && modelField) modelField.value = modelParam;
      });
    });
  }

  function setupDrawer() {
    const openBtn = document.querySelector("[data-open-menu]");
    const closeBtn = document.querySelector("[data-close-menu]");
    const drawer = document.querySelector("[data-drawer]");
    const overlay = document.querySelector("[data-drawer-overlay]");

    function open() {
      drawer?.classList.add("is-open");
      overlay?.classList.add("is-open");
      document.body.classList.add("drawer-open");
      openBtn?.setAttribute("aria-expanded", "true");
    }

    function close() {
      drawer?.classList.remove("is-open");
      overlay?.classList.remove("is-open");
      document.body.classList.remove("drawer-open");
      openBtn?.setAttribute("aria-expanded", "false");
    }

    openBtn?.addEventListener("click", open);
    closeBtn?.addEventListener("click", close);
    overlay?.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  function markCurrentNav() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("[data-nav] a").forEach(function (link) {
      const href = link.getAttribute("href");
      if (href === path || (path === "" && href === "index.html")) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    mountFeatured();
    mountCatalog();
    mountCraneDetail();
    setupForms();
    setupDrawer();
    markCurrentNav();
    setupHeroDraw();
    setupSteps();
    setupReveal();
    if (window.STARY_GOROD_TEXT_TYPE) {
      window.STARY_GOROD_TEXT_TYPE.setup();
    }
    if (window.STARY_GOROD_TARGET_CURSOR) {
      window.STARY_GOROD_TARGET_CURSOR.init({
        spinDuration: 2,
        hideDefaultCursor: true,
        parallaxOn: true,
        hoverDuration: 0.2,
        cursorColor: "#ffffff",
        cursorColorOnTarget: "#ffb800"
      });
    }
  });

  function setupHeroDraw() {
    const hero = document.querySelector(".hero");
    if (!hero) return;
    requestAnimationFrame(function () {
      hero.classList.add("is-drawn");
    });
  }

  function setupSteps() {
    const steps = document.querySelector("[data-steps]");
    if (!steps) return;

    if (!("IntersectionObserver" in window)) {
      steps.classList.add("is-inview");
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(steps);
  }

  function setupReveal() {
    observeReveals(document);
  }
})();
