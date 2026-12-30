(() => {
  "use strict";
  const skins = [
    { id: "angela", name: "Angela", title: "Floral Elf · Collector" },
    { id: "ling", name: "Ling", title: "Serene Plume · Collector" },
    { id: "gusion", name: "Gusion", title: "Night Owl · Collector" },
    { id: "guinevere", name: "Guinevere", title: "Psion of Tomorrow · Legend" },
  ];
  const scene = document.getElementById("scene");
  const motion = document.getElementById("motion");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection = navigator.connection;
  let paused = reduced.matches || Boolean(connection && connection.saveData);
  let visible = true;
  let inView = true;
  let active = 0;
  let timer = 0;
  let generation = 0;
  let layer = scene.querySelector(".scene-layer");
  const canPlay = () => !paused && visible && inView;

  function updateMotion() {
    window.clearTimeout(timer);
    motion.textContent = paused ? "▶" : "Ⅱ";
    motion.setAttribute("aria-label", paused ? "Play skin animation" : "Pause skin animation");
    motion.title = paused ? "Play animation" : "Pause animation";
    const video = layer.querySelector("video");
    if (canPlay()) {
      if (video) void video.play().catch(() => {});
      else attachVideo(layer, active);
      timer = window.setTimeout(() => show((active + 1) % skins.length), 3800);
    } else if (video) video.pause();
  }

  function attachVideo(target, index) {
    if (!canPlay() || target.querySelector("video")) return;
    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.playbackRate = 1.9;
    video.addEventListener("playing", () => video.classList.add("is-playing"));
    video.addEventListener("error", () => video.remove());
    video.src = skins[index].id + ".mp4";
    target.append(video);
    void video.play().catch(() => {});
  }

  function show(index) {
    window.clearTimeout(timer);
    const ticket = ++generation;
    const skin = skins[index];
    const image = new Image();
    image.decoding = "async";
    image.src = skin.id + ".webp";
    const commit = () => {
      if (ticket !== generation) return;
      const outgoing = layer;
      const incoming = document.createElement("div");
      incoming.className = "scene-layer";
      image.alt = "";
      incoming.append(image);
      scene.append(incoming);
      layer = incoming;
      active = index;
      document.getElementById("skin-name").textContent = skin.name;
      document.getElementById("skin-title").textContent = skin.title;
      document.getElementById("scene-count").textContent = String(index + 1).padStart(2, "0") + " / 04";
      if (canPlay()) attachVideo(incoming, index);
      window.requestAnimationFrame(() => {
        incoming.classList.add("is-current");
        outgoing.classList.remove("is-current");
      });
      window.setTimeout(() => {
        if (outgoing !== layer) {
          const video = outgoing.querySelector("video");
          if (video) video.pause();
          outgoing.remove();
        }
      }, 700);
      updateMotion();
    };
    if (image.complete && image.naturalWidth) commit();
    else {
      image.addEventListener("load", commit, { once: true });
      image.addEventListener("error", updateMotion, { once: true });
    }
  }

  document.getElementById("prev").addEventListener("click", () => show((active + skins.length - 1) % skins.length));
  document.getElementById("next").addEventListener("click", () => show((active + 1) % skins.length));
  motion.addEventListener("click", () => { paused = !paused; updateMotion(); });
  reduced.addEventListener("change", () => { paused = reduced.matches; updateMotion(); });
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; updateMotion(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      const next = entries[0].isIntersecting;
      if (inView !== next) { inView = next; updateMotion(); }
    }).observe(scene);
  }
  window.addEventListener("load", () => updateMotion(), { once: true });
  motion.textContent = paused ? "▶" : "Ⅱ";
  motion.setAttribute("aria-label", paused ? "Play skin animation" : "Pause skin animation");

  const packs = Array.from(document.querySelectorAll(".pack"));
  const balance = document.getElementById("balance");
  const meter = document.querySelector(".meter");
  const number = new Intl.NumberFormat("en");
  let selected = packs[0];
  function renderGoal() {
    const cost = Number(selected.dataset.points);
    const amount = Math.max(0, Math.min(1000000, Math.floor(Number(balance.value) || 0)));
    const percent = Math.min(100, Math.floor(amount / cost * 100));
    document.getElementById("goal-name").textContent = number.format(Number(selected.dataset.diamonds)) + " diamonds";
    document.getElementById("goal-cost").textContent = number.format(cost) + " points needed";
    document.getElementById("remaining").textContent = amount >= cost ? "Goal reached in this example" : number.format(cost - amount) + " points to go";
    document.getElementById("meter-fill").style.width = percent + "%";
    meter.setAttribute("aria-valuenow", String(percent));
    packs.forEach((pack) => {
      const current = pack === selected;
      pack.classList.toggle("is-selected", current);
      pack.setAttribute("aria-pressed", String(current));
    });
  }
  packs.forEach((pack) => pack.addEventListener("click", () => {
    selected = pack;
    try { localStorage.setItem("gemlane-preview-goal", pack.dataset.diamonds); } catch {}
    renderGoal();
  }));
  try {
    const saved = localStorage.getItem("gemlane-preview-goal");
    selected = packs.find((pack) => pack.dataset.diamonds === saved) || selected;
  } catch {}
  balance.addEventListener("input", renderGoal);
  renderGoal();
  const menu = document.querySelector(".mobile-menu");
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => { menu.open = false; }));
})();
