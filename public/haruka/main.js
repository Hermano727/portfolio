const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const sections = all("section");
const names = [
  "Wake Beach",
  "Rapids",
  "Beginner's Region",
  "Creatures",
  "Waystone",
];
const chapters = ["Wake Beach", "Rapids", "The world", "Creatures", "Waystone"];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const dialog = $("dialog");
const videos = all("video");
let chapter = 0,
  night = false,
  models;

function go(index) {
  sections[(index + sections.length) % sections.length].scrollIntoView({
    behavior: motion.matches ? "instant" : "smooth",
  });
}
chapters.forEach((name, i) => {
  const btn = document.createElement("button");
  btn.innerHTML = "<small>0" + (i + 1) + "</small>" + name;
  btn.onclick = () => {
    dialog.close();
    go(i);
  };
  $("dialog div").append(btn);
});
$("#menu").onclick = () => dialog.showModal();
$("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.clientX < dialog.getBoundingClientRect().left) dialog.close();
};
$("nav button").onclick = () => go(chapter - 1);
$("nav button:last-child").onclick = () => go(chapter + 1);
$("#explore").onclick = () => go(1);
addEventListener("keydown", (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
  const to = {
    ArrowLeft: chapter - 1,
    ArrowRight: chapter + 1,
    ArrowDown: Math.min(4, chapter + 1),
    ArrowUp: Math.max(0, chapter - 1),
  }[e.key];
  if (to !== undefined) {
    e.preventDefault();
    go(to);
  }
});

const audio = $("audio");
audio.volume = 0.34;
const sound = $("#sound");
audio.onplay = audio.onpause = () => {
  sound.setAttribute("aria-pressed", String(!audio.paused));
  sound.lastElementChild.textContent = audio.paused ? "Sound off" : "Sound on";
};
sound.onclick = () => {
  if (!audio.paused) return audio.pause();
  audio.play().catch((error) => {
    if (error.name !== "AbortError")
      sound.lastElementChild.textContent = "Audio unavailable";
  });
};

function playScene() {
  videos.forEach((video, i) => {
    const visible =
      video.closest("section") === sections[chapter] &&
      (chapter === 0
        ? i === Number(night)
        : chapter !== 2 || $("#land").classList.contains("forest"));
    if (visible && !motion.matches && !document.hidden)
      video.play().catch(() => {});
    else video.pause();
  });
  models?.show(document.hidden ? -1 : chapter);
}
all(".lighting button").forEach(
  (button, i, buttons) =>
    (button.onclick = () => {
      night = Boolean(i);
      $("#wake").classList.toggle("dark", night);
      buttons.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === button)),
      );
      playScene();
    }),
);
$("#trail").onclick = () => {
  const forest = $("#land").classList.toggle("forest");
  playScene();
  names[2] = forest ? "Wardenwood" : "Beginner's Region";
  $("#land h2").textContent = $(".location span").textContent = names[2];
  $("#trail").firstChild.textContent = forest
    ? "Back to Beginner's Region "
    : "Into Wardenwood ";
};
function activate(i) {
  chapter = i;
  sections.forEach((s, j) => s.classList.toggle("active", i === j));
  $(".location span").textContent = names[i];
  $("#count").textContent = "0" + (i + 1);
  $("progress").value = i + 1;
  $("#explore").hidden = i !== 0;
  all("dialog div button").forEach((b, j) =>
    b.setAttribute("aria-current", String(i === j)),
  );
  playScene();
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.intersectionRatio >= 0.51)
        activate(sections.indexOf(entry.target));
  },
  { threshold: 0.51 },
);
sections.forEach((s) => observer.observe(s));
document.addEventListener("visibilitychange", playScene);
motion.addEventListener("change", playScene);
activate(
  Math.max(
    0,
    Math.min(
      sections.length - 1,
      Math.round(scrollY / sections[0].offsetHeight) || 0,
    ),
  ),
);

const modelControls = all(".stage button");
modelControls.forEach((button) => (button.disabled = true));
const lazy = new IntersectionObserver(
  (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    lazy.disconnect();
    import("./models.js")
      .then((m) => m.prepare(motion))
      .then((api) => {
        models = api;
        playScene();
      })
      .catch(fallback)
      .finally(() => {
        modelControls.forEach((button) => (button.disabled = false));
        all(".stage").forEach((stage) => stage.removeAttribute("aria-busy"));
      });
  },
  { rootMargin: "100% 0px" },
);
lazy.observe($("#bestiary"));

function fallback() {
  for (const canvas of all(".model")) canvas.remove();
  for (const section of all(".stage")) {
    const img = document.createElement("img");
    img.className = "still";
    img.alt = "";
    img.src = section.id === "bestiary" ? "mossback.webp" : "stone.webp";
    section.prepend(img);
  }
  $("#moves").hidden = $("#replay").hidden = true;
  all(".switch button").forEach(
    (button, i, buttons) =>
      (button.onclick = () => {
        $("#bestiary h2").textContent = button.textContent;
        $("#bestiary img.still").src = button.dataset.model + ".webp";
        buttons.forEach((b) =>
          b.setAttribute("aria-pressed", String(b === button)),
        );
      }),
  );
}
