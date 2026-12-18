// --- Timetable -------------------------------------------------------------
const TYPES = {
  "Strength Lab": { color: "#a6cc00", room: "Iron Room" },
  Burn: { color: "#ff4d2e", room: "Engine Room" },
  Ride: { color: "#7b61ff", room: "Ride Studio" },
  Reset: { color: "#1fb8e0", room: "Recovery Suite" },
};
const COACHES = ["Maya", "Jonas", "Sasha", "Dev"];
const COACH_FOR = { "Strength Lab": "Maya", Burn: "Jonas", Ride: "Sasha", Reset: "Dev" };
const TIMES = ["06:00", "07:15", "09:30", "12:30", "17:30", "18:45", "20:00"];

// Deterministic pseudo-random so each day's timetable is stable across reloads
function rng(seed) {
  return () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
}
function classesFor(date) {
  const r = rng(date.getFullYear() * 1000 + date.getMonth() * 40 + date.getDate());
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  const times = weekend ? ["08:00", "09:15", "10:30", "12:00", "16:00"] : TIMES;
  const names = Object.keys(TYPES);
  return times.map((time) => {
    const name = names[Math.floor(r() * names.length)];
    const capacity = name === "Ride" ? 20 : 12;
    const taken = Math.floor(r() * (capacity + 1));
    return { time, name, coach: r() > 0.25 ? COACH_FOR[name] : COACHES[Math.floor(r() * 4)], capacity, left: capacity - taken };
  });
}

const daysEl = document.getElementById("days");
const slotsEl = document.getElementById("slots");
const today = new Date();
const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(today);
  d.setDate(today.getDate() + i);
  return d;
});
const booked = new Set(JSON.parse(localStorage.getItem("pulse-booked") || "[]"));

daysEl.innerHTML = days
  .map((d, i) => `<button class="day${i === 0 ? " active" : ""}" data-i="${i}" role="tab">
      <small>${i === 0 ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</small>
      <strong>${d.getDate()}</strong>
    </button>`)
  .join("");

function renderDay(i) {
  const d = days[i];
  const now = new Date();
  slotsEl.innerHTML = classesFor(d)
    .map((c, j) => {
      const id = `${d.toDateString()}-${c.time}`;
      const [h, m] = c.time.split(":");
      const start = new Date(d); start.setHours(+h, +m, 0, 0);
      const past = start < now;
      const isBooked = booked.has(id);
      const left = isBooked ? Math.max(c.left - 1, 0) : c.left;
      const full = left === 0 && !isBooked;
      const pct = ((c.capacity - left) / c.capacity) * 100;
      const t = TYPES[c.name];
      return `<div class="slot" style="animation-delay:${j * 40}ms">
        <time>${c.time}</time>
        <div class="s-name"><span class="dot" style="background:${t.color}"></span>${c.name}</div>
        <div class="s-meta">with ${c.coach} · ${t.room}</div>
        <div class="spots${left <= 3 ? " low" : ""}">${full ? "Waitlist" : `${left} of ${c.capacity} spots left`}<span class="bar"><i style="width:${pct}%"></i></span></div>
        <button class="book${isBooked ? " booked" : ""}" data-id="${id}" ${past ? "disabled" : ""}>
          ${past ? "Finished" : isBooked ? "Booked ✓" : full ? "Join waitlist" : "Book"}
        </button>
      </div>`;
    })
    .join("");
}

daysEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".day");
  if (!btn) return;
  daysEl.querySelectorAll(".day").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  renderDay(+btn.dataset.i);
});
slotsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".book");
  if (!btn || btn.disabled) return;
  const id = btn.dataset.id;
  booked.has(id) ? booked.delete(id) : booked.add(id);
  localStorage.setItem("pulse-booked", JSON.stringify([...booked]));
  renderDay(+daysEl.querySelector(".day.active").dataset.i);
});
renderDay(0);

// --- Pricing toggle --------------------------------------------------------
document.querySelectorAll(".toggle button").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll(".toggle button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const key = btn.dataset.period === "annual" ? "a" : "m";
    document.querySelectorAll(".amt").forEach((el) => animateNumber(el, +el.dataset[key]));
  })
);
function animateNumber(el, to) {
  const from = +el.textContent;
  const start = performance.now();
  (function step(now) {
    const t = Math.min((now - start) / 400, 1);
    el.textContent = Math.round(from + (to - from) * t);
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

// --- CTA form --------------------------------------------------------------
document.getElementById("ctaForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = e.target.querySelector("input");
  const msg = document.getElementById("ctaMsg");
  if (!input.checkValidity()) {
    msg.textContent = "Please enter a valid email address.";
    return;
  }
  msg.textContent = "You're in. Check your inbox for your free class code. 💪";
  e.target.reset();
});

// --- Reveal ---------------------------------------------------------------
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
  { threshold: 0.15 }
);
document.querySelectorAll(".head, .class-card, .coach, .plan, .big-quote").forEach((el, i) => {
  el.classList.add("reveal");
  el.style.transitionDelay = `${(i % 4) * 80}ms`;
  io.observe(el);
});

document.getElementById("year").textContent = new Date().getFullYear();
