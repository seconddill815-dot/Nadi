const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const state = {
  date: "27 августа",
  time: "18:00",
  activity: "Ресторан",
  noAttempts: 0,
  answer: null
};

const screens = [$("#screen1"), $("#screen2"), $("#screen3"), $("#screen4")];

function goTo(index) {
  screens.forEach((s, i) => s.classList.toggle("active", i === index));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("#wax").addEventListener("click", () => {
  $("#envelope").classList.add("open");
  setTimeout(() => goTo(1), 1050);
});

$("#continueBtn").addEventListener("click", () => goTo(2));

$$(".option").forEach(btn => {
  btn.addEventListener("click", () => {
    state.activity = btn.dataset.option;
    $$(".option").forEach(x => x.classList.remove("selected"));
    btn.classList.add("selected");
  });
});

$$(".chip[data-date]").forEach(btn => {
  btn.addEventListener("click", () => {
    state.date = btn.dataset.date;
    $$("#dates .chip").forEach(x => x.classList.remove("selected"));
    btn.classList.add("selected");
    updateTicket();
  });
});

$$(".chip[data-time]").forEach(btn => {
  btn.addEventListener("click", () => {
    state.time = btn.dataset.time;
    $$("#times .chip").forEach(x => x.classList.remove("selected"));
    btn.classList.add("selected");
    updateTicket();
  });
});

$("#toFinal").addEventListener("click", () => {
  updateTicket();
  goTo(3);
});

function updateTicket() {
  $("#ticketDate").textContent = state.date.toUpperCase();
  $("#ticketTime").textContent = state.time;
  $("#ticketActivity").textContent = state.activity.toUpperCase();
}

/*
  Главная фишка:
  при попытке нажать «Нет» YES становится больше,
  а NO убегает в другую точку контейнера и уменьшается.
  Работает и мышью, и на телефоне.
*/
const noBtn = $("#noBtn");
const yesBtn = $("#yesBtn");
const zone = $("#answerZone");
const attempts = $("#attempts");

function escapeNo(event) {
  if (state.answer) return;

  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }

  state.noAttempts++;

  const level = Math.min(state.noAttempts, 7);
  yesBtn.classList.remove("grow", "big");
  if (level >= 2) yesBtn.classList.add("grow");
  if (level >= 4) yesBtn.classList.add("big");

  noBtn.classList.remove("shrink", "tiny");
  if (level >= 2) noBtn.classList.add("shrink");
  if (level >= 5) noBtn.classList.add("tiny");

  const maxX = Math.max(0, zone.clientWidth - noBtn.offsetWidth - 20);
  const maxY = Math.max(0, zone.clientHeight - noBtn.offsetHeight - 20);
  const x = 10 + Math.random() * maxX;
  const y = 10 + Math.random() * maxY;

  noBtn.style.position = "absolute";
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;

  const messages = [
    "Эй 😄 попробуй ещё раз",
    "Не-не, кнопка «Нет» передумала",
    "Она опять убежала 🙈",
    "Кажется, «Да» становится всё убедительнее ❤️",
    "Ну куда ты нажимаешь? 😏",
    "Последняя попытка... наверное",
    "Ладно, «Нет» почти исчезла 😂"
  ];
  attempts.textContent = messages[Math.min(level - 1, messages.length - 1)];
}

["pointerenter", "pointerdown", "touchstart"].forEach(type => {
  noBtn.addEventListener(type, escapeNo, { passive: false });
});

noBtn.addEventListener("click", escapeNo);

yesBtn.addEventListener("pointerenter", () => {
  if (!state.answer) yesBtn.classList.add("grow");
});

yesBtn.addEventListener("click", async () => {
  if (state.answer) return;
  state.answer = "Да, я иду ❤️";
  yesBtn.classList.add("disabled");
  noBtn.classList.add("disabled");
  attempts.textContent = "Отправляю твой ответ…";

  const payload = {
    answer: state.answer,
    date: state.date,
    time: state.time,
    activity: state.activity,
    platform: navigator.platform || "unknown",
    browser: navigator.userAgent.slice(0, 180),
    language: navigator.language || "unknown",
    screen: `${screen.width}×${screen.height}`
  };

  try {
    const response = await fetch("/api/date-response", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || "send failed");

    attempts.textContent = "";
    $("#success").classList.add("show");
    burst();
  } catch (e) {
    console.error(e);
    state.answer = null;
    yesBtn.classList.remove("disabled");
    noBtn.classList.remove("disabled");
    attempts.textContent = "Не удалось отправить ответ. Попробуй ещё раз.";
  }
});

function burst() {
  const symbols = ["♥", "♡", "✦", "✧"];
  for (let i = 0; i < 45; i++) {
    const el = document.createElement("span");
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.position = "fixed";
    el.style.left = "50%";
    el.style.top = "55%";
    el.style.zIndex = "100";
    el.style.color = Math.random() > .5 ? "#a93660" : "#d85f82";
    el.style.fontSize = `${12 + Math.random() * 20}px`;
    document.body.appendChild(el);

    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 340;
    el.animate([
      { transform: "translate(-50%,-50%) scale(.3)", opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(angle)*distance}px), calc(-50% + ${Math.sin(angle)*distance}px)) rotate(300deg)`, opacity: 0 }
    ], { duration: 1000 + Math.random()*900, easing: "cubic-bezier(.1,.8,.3,1)" });
    setTimeout(() => el.remove(), 2000);
  }
}

const music = $("#music");
$("#musicToggle").addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      $("#musicIcon").textContent = "❚❚";
      $("#musicLabel").textContent = "стоп";
    } else {
      music.pause();
      $("#musicIcon").textContent = "♫";
      $("#musicLabel").textContent = "музыка";
    }
  } catch {
    $("#musicLabel").textContent = "music.mp3";
  }
});

function floatHeart() {
  const h = document.createElement("span");
  h.className = "heart";
  h.textContent = Math.random() > .25 ? "♥" : "♡";
  h.style.left = `${Math.random()*100}%`;
  h.style.fontSize = `${10+Math.random()*19}px`;
  h.style.animationDuration = `${8+Math.random()*9}s`;
  $("#hearts").appendChild(h);
  setTimeout(() => h.remove(), 18000);
}
for (let i=0;i<12;i++) floatHeart();
setInterval(floatHeart, 900);

updateTicket();
