(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  document.getElementById("year").textContent = new Date().getFullYear();

  // Project grid: only when there are 2+ projects
  var projects = window.PROJECTS || [];
  if (projects.length >= 2) {
    var grid = document.getElementById("project-grid");
    projects.forEach(function (p) {
      var a = document.createElement("a");
      a.className = "card"; a.href = p.link; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = '<img loading="lazy" alt=""><div class="card__body"><h3></h3><p></p></div>';
      a.querySelector("img").src = p.image;
      a.querySelector("h3").textContent = p.title;
      a.querySelector("p").textContent = p.summary;
      grid.appendChild(a);
    });
    document.getElementById("more-work").hidden = false;
  }

  // Ad folders + viewer
  var folders = document.getElementById("ad-folders");
  var viewer = document.getElementById("viewer");
  var track = document.getElementById("viewer-track");
  (window.AD_FOLDERS || []).forEach(function (f) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "folder";
    b.innerHTML = '<span class="folder__stack"><img loading="lazy" width="374" height="534" alt=""></span><span class="folder__name"></span><span class="folder__count"></span>';
    b.querySelector("img").src = f.ads[0];
    b.querySelector("img").alt = f.name + " family ad";
    b.querySelector(".folder__name").textContent = f.name;
    b.querySelector(".folder__count").textContent = "1 example of " + f.total + " ads";
    b.addEventListener("click", function () {
      document.getElementById("viewer-title").textContent = f.name + " family";
      track.innerHTML = "";
      f.ads.forEach(function (src, i) {
        var fig = document.createElement("figure");
        fig.innerHTML = '<img alt=""><figcaption></figcaption>';
        fig.querySelector("img").src = src;
        fig.querySelector("img").alt = f.name + " family ad " + (i + 1);
        fig.querySelector("figcaption").textContent = "One example of the " + f.total + " ads I designed for the " + f.name + " family";
        track.appendChild(fig);
      });
      if (viewer.showModal) viewer.showModal(); else viewer.setAttribute("open", "");
    });
    folders.appendChild(b);
  });
  viewer.querySelector(".viewer__close").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });


  // Gentle 3D tilt on the laptop and ad folders (mouse/trackpad only)
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tilt(host, target, max) {
    host.addEventListener("pointermove", function (e) {
      var r = host.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      target.style.transform = "rotateX(" + (-y * max).toFixed(2) + "deg) rotateY(" + (x * max).toFixed(2) + "deg)";
    });
    host.addEventListener("pointerleave", function () { target.style.transform = ""; });
  }
  if (fine && !calm) {
    var lap = document.querySelector(".laptop");
    if (lap) { lap.classList.add("showcase__tilt"); tilt(document.querySelector(".showcase"), lap, 6); }
    document.querySelectorAll(".folder").forEach(function (b) { tilt(b, b.querySelector(".folder__stack"), 12); });
  }

  // Consultation times: limit pickers to the next 7 days
  (function () {
    function local(d) { d = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); }
    var now = new Date(), max = new Date(now.getTime() + 7 * 864e5);
    document.querySelectorAll('.times input[type="datetime-local"]').forEach(function (el) { el.min = local(now); el.max = local(max); });
  })();

  // Draft preview: the form only sends once the site is on Netlify
  if (!/netlify\.app$|masondesignz/.test(location.hostname)) {
    document.querySelector(".form").addEventListener("submit", function (e) {
      e.preventDefault();
      document.getElementById("form-note").textContent = "Draft preview: this form will send to Paul's email once the site is live on Netlify.";
    });
  }
})();
