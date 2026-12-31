/* ITEM Research Group — Lightweight Vanilla JS (Menu + Publication Filters + Copy Citation + Figure Lightbox) */
(function () {
  "use strict";

  var isZh = (document.documentElement.getAttribute("lang") || "").toLowerCase().indexOf("zh") === 0;

  // Mobile navigation drawer
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("open", !expanded);
    });
  }

  // Publications interactive filter & search
  var searchInput = document.getElementById("pub-search");
  var areaButtons = document.querySelectorAll("[data-filter-area]");
  var pubItems = document.querySelectorAll(".pub-item[data-areas]");
  var countEl = document.getElementById("pub-visible-count");

  if (pubItems.length > 0) {
    var activeArea = "all";

    function applyFilters() {
      var q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      var visible = 0;

      pubItems.forEach(function (el) {
        var areas = (el.getAttribute("data-areas") || "").split(",");
        var text = (el.textContent || "").toLowerCase();
        var matchArea = activeArea === "all" || areas.indexOf(activeArea) !== -1;
        var matchQuery = !q || text.indexOf(q) !== -1;
        var show = matchArea && matchQuery;
        el.classList.toggle("hidden", !show);
        if (show) visible += 1;
      });

      if (countEl) {
        countEl.textContent = isZh
          ? "当前显示 " + visible + " / " + pubItems.length + " 项成果"
          : "Showing " + visible + " of " + pubItems.length + " entries";
      }

      // Hide empty group headers when filtering
      document.querySelectorAll(".pub-group-block").forEach(function (blk) {
        var anyVisible = blk.querySelector(".pub-item:not(.hidden)") !== null;
        blk.classList.toggle("hidden", !anyVisible);
      });
    }

    // Read ?area=area-1 from URL when arriving from Research page (also tolerates legacy ?pillar= URLs)
    try {
      var params = new URLSearchParams(window.location.search);
      var qa = params.get("area") || (params.get("pillar") || "").replace("pillar-", "area-");
      if (qa && ["area-1", "area-2", "area-3"].indexOf(qa) !== -1) {
        activeArea = qa;
      }
    } catch (e) {}

    areaButtons.forEach(function (btn) {
      var val = btn.getAttribute("data-filter-area");
      btn.classList.toggle("active", val === activeArea);
      btn.addEventListener("click", function () {
        activeArea = val;
        areaButtons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilters);
    }

    applyFilters();
  }

  // Copy citation buttons
  document.querySelectorAll(".copy-cite-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cite = btn.getAttribute("data-citation") || "";
      if (!cite) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cite).then(function () {
          var prev = btn.textContent;
          btn.textContent = isZh ? "已复制" : "Copied!";
          setTimeout(function () {
            btn.textContent = prev;
          }, 1500);
        });
      }
    });
  });

  // Lightweight click-to-enlarge figure lightbox (Research & Framework figures)
  var zoomTargets = document.querySelectorAll(".area-visual-stack figure img, .framework-box img");
  if (zoomTargets.length > 0) {
    var overlay = document.createElement("div");
    overlay.className = "lightbox-overlay hidden";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML =
      '<div class="lightbox-dialog">' +
      '<button class="lightbox-close" type="button" aria-label="' + (isZh ? "关闭大图" : "Close figure") + '">&times;</button>' +
      '<img src="" alt="">' +
      '<div class="lightbox-caption"></div>' +
      "</div>";
    document.body.appendChild(overlay);

    var lbImg = overlay.querySelector("img");
    var lbCap = overlay.querySelector(".lightbox-caption");
    var lbClose = overlay.querySelector(".lightbox-close");

    function closeLb() {
      overlay.classList.add("hidden");
      lbImg.setAttribute("src", "");
    }

    zoomTargets.forEach(function (img) {
      img.addEventListener("click", function () {
        var fig = img.closest("figure");
        var cap = fig ? fig.querySelector("figcaption") : null;
        lbImg.setAttribute("src", img.getAttribute("src") || "");
        lbImg.setAttribute("alt", img.getAttribute("alt") || "");
        lbCap.textContent = cap ? cap.textContent : img.getAttribute("alt") || "";
        overlay.classList.remove("hidden");
      });
    });

    lbClose.addEventListener("click", closeLb);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !overlay.classList.contains("hidden")) closeLb();
    });
  }
})();
