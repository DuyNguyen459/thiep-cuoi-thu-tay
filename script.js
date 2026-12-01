/* ==========================================================================
   Thiệp Cưới Thanh Thuý & Minh Vít — Hướng 3: “Phong Bì & Thư Tay”
   script.js
   ========================================================================== */

/* ---------- CẤU HÌNH NHANH (sửa tại đây) ---------- */
const CONFIG = {
  weddingDate: "2026-12-16T11:00:00+07:00", // Giờ khai tiệc (đếm ngược)
  ceremonyStart: "20261216T023000Z",        // 09:30 giờ VN = 02:30 UTC
  partyEnd: "20261216T070000Z",             // 14:00 giờ VN = 07:00 UTC
  eventTitle: "Đám cưới Thanh Thuý & Minh Vít",
  eventPlace: "Tư gia nhà gái - Thôn 9, xã Chư Krey, Gia Lai",
  songTitle: "♪ Giai điệu ngày chung đôi",
  // (Tuỳ chọn) Dán link Google Apps Script Web App để lưu RSVP & lời chúc về Google Sheets
  sheetEndpoint: "",
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const pad = (n) => String(n).padStart(2, "0");

/* ---------- Toast thông báo nhỏ ---------- */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

/* ---------- Gửi dữ liệu lên Google Sheets (nếu cấu hình) ---------- */
function sendToSheet(type, payload) {
  if (!CONFIG.sheetEndpoint) return;
  fetch(CONFIG.sheetEndpoint, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ type, time: new Date().toISOString(), ...payload }),
  }).catch(() => {});
}

/* ==========================================================================
   Tải ảnh thông minh: tự hiện khung giấy màu nước nếu chưa có file ảnh
   ========================================================================== */
function loadPhoto(el) {
  const src = el.dataset.src;
  el.classList.add("is-empty");
  if (!src) return;
  const img = new Image();
  img.onload = () => {
    el.style.backgroundImage = `url("${src}")`;
    el.classList.remove("is-empty");
    el.classList.add("is-loaded");
  };
  img.src = src;
}
$$(".photo[data-src]").forEach(loadPhoto);

/* ==========================================================================
   0. MÀN PHONG BÌ, VỠ SÁP CHỮ HỶ & TRƯỢT LÁ THƯ TAY
   ========================================================================== */
(function initEnvelopeGate() {
  const params = new URLSearchParams(location.search);
  const rawGuest = params.get("khach") || params.get("to");
  if (rawGuest) {
    const guestName = rawGuest.replace(/[-_+]+/g, " ").trim();
    if (guestName) {
      ["#guestGate", "#guestLetter", "#guestSalute"].forEach((id) => {
        const el = $(id);
        if (el) el.textContent = guestName;
      });
      const rsvpName = $("#rsvpName");
      const wishName = $("#wishName");
      if (rsvpName) rsvpName.value = guestName;
      if (wishName) wishName.value = guestName;
    }
  }

  const gate = $("#gate");
  const openBtn = $("#openBtn");
  let opened = false;

  function openInvitation(instant = false) {
    if (opened) return;
    opened = true;

    if (instant) {
      document.body.classList.remove("locked");
      document.body.classList.add("opened");
      gate.remove();
      $("#petalToggle").hidden = false;
      startPetals();
      playMusic();
      return;
    }

    // Bước 1: Vỡ sáp niêm phong + mở nắp phong bì + lá thư trượt lên
    gate.classList.add("is-opening");
    confetti(36, 0.52);
    playMusic();

    // Bước 2: Mở khoá trang thư chính & làm mờ màn phong bì
    setTimeout(() => {
      document.body.classList.remove("locked");
      document.body.classList.add("opened");
      gate.classList.add("is-fadeout");
      $("#petalToggle").hidden = false;

      const hashTarget = location.hash && $(location.hash);
      if (hashTarget) hashTarget.scrollIntoView({ behavior: "instant" });
      else window.scrollTo(0, 0);

      startPetals();
    }, 1450);

    // Bước 3: Gỡ hẳn lớp phong bì sau khi hiệu ứng hoàn tất
    setTimeout(() => gate.remove(), 2350);
  }

  openBtn.addEventListener("click", () => openInvitation(false));

  // Mở nhanh không qua phong bì khi thêm ?mo=1
  if (params.has("mo")) openInvitation(true);
})();

/* ==========================================================================
   NHẠC NỀN — ĐĨA THAN XOAY & HIỆN TÊN BẢN NHẠC KHI CHẠM
   ========================================================================== */
const bgm = $("#bgm");
const musicDock = $("#musicDock");
const musicBtn = $("#musicBtn");
const musicLabel = $("#musicLabel");
let labelTimer;

if (musicLabel && CONFIG.songTitle) {
  musicLabel.textContent = CONFIG.songTitle;
}

function flashMusicLabel(text) {
  if (!musicDock || !musicLabel) return;
  if (text) musicLabel.textContent = text;
  musicDock.classList.add("show-title");
  clearTimeout(labelTimer);
  labelTimer = setTimeout(() => musicDock.classList.remove("show-title"), 3200);
}

function playMusic() {
  musicDock.hidden = false;
  bgm.volume = 0.6;
  bgm
    .play()
    .then(() => {
      musicBtn.classList.add("playing");
      flashMusicLabel(CONFIG.songTitle);
    })
    .catch(() => {
      musicBtn.classList.remove("playing");
    });
}

musicBtn.addEventListener("click", () => {
  if (bgm.paused) {
    playMusic();
  } else {
    bgm.pause();
    musicBtn.classList.remove("playing");
    flashMusicLabel("♪ Đã tạm dừng nhạc");
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && !bgm.paused) {
    bgm.pause();
    bgm.dataset.resume = "1";
  } else if (!document.hidden && bgm.dataset.resume) {
    delete bgm.dataset.resume;
    playMusic();
  }
});

/* ==========================================================================
   CÁNH HOA HỒNG PHẤN & LÁ XÔ THƠM MÀU NƯỚC RƠI NHẸ (CÓ NÚT BẬT/TẮT)
   ========================================================================== */
let petalsActive = true;
const petalToggle = $("#petalToggle");

petalToggle.addEventListener("click", () => {
  petalsActive = !petalsActive;
  petalToggle.classList.toggle("is-off", !petalsActive);
  $("#petals").style.opacity = petalsActive ? "1" : "0";
  toast(petalsActive ? "Đã bật cánh hoa rơi ✿" : "Đã tắt cánh hoa rơi");
});

function startPetals() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("#petals");
  const ctx = cv.getContext("2d");
  // Sắc hoa hồng phấn, kem bông, lá sage & nhụy vàng đồng (Bảng màu C)
  const palette = ["#F3E1DA", "#E8D3CB", "#FFFDF9", "#A8B9A3", "#8FA58A", "#DFC394"];
  let W, H, dpr, items;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr;
    H = cv.height = innerHeight * dpr;
  }

  function spawn(initial) {
    const isSageLeaf = Math.random() < 0.34;
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -24 * dpr,
      r: (4.5 + Math.random() * 5.5) * dpr,
      vy: (0.28 + Math.random() * 0.55) * dpr,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.012,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.022,
      color: isSageLeaf
        ? (Math.random() < 0.5 ? "#8FA58A" : "#B2C3AE")
        : palette[(Math.random() * 3) | 0],
      leaf: isSageLeaf,
      alpha: 0.45 + Math.random() * 0.32,
    };
  }

  resize();
  addEventListener("resize", resize);
  const total = innerWidth < 600 ? 16 : 26;
  items = Array.from({ length: total }, () => spawn(true));

  (function animate() {
    if (!document.hidden && petalsActive) {
      ctx.clearRect(0, 0, W, H);
      for (const p of items) {
        p.sway += p.swaySpeed;
        p.x += Math.sin(p.sway) * 0.55 * dpr;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > H + 24 * dpr) Object.assign(p, spawn(false));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (p.leaf) {
          // Hình chiếc lá khuynh diệp / xô thơm thon mềm
          ctx.ellipse(0, 0, p.r * 0.38, p.r * 1.25, 0, 0, Math.PI * 2);
        } else {
          // Hình cánh hoa hồng phấn bầu mềm
          ctx.moveTo(0, -p.r * 0.8);
          ctx.bezierCurveTo(p.r * 0.9, -p.r * 0.6, p.r * 0.85, p.r * 0.7, 0, p.r * 0.9);
          ctx.bezierCurveTo(-p.r * 0.85, p.r * 0.7, -p.r * 0.9, -p.r * 0.6, 0, -p.r * 0.8);
        }
        ctx.fill();
        ctx.restore();
      }
    }
    requestAnimationFrame(animate);
  })();
}

/* ==========================================================================
   PARALLAX NHẸ CHO ẢNH BÌA THƯ + HIỆN DẦN KHI CUỘN
   ========================================================================== */
const heroPhoto = $(".hero__photo");
addEventListener(
  "scroll",
  () => {
    if (!heroPhoto) return;
    const y = scrollY;
    if (y < innerHeight * 1.1) {
      heroPhoto.style.transform = `translateY(${y * 0.14}px) scale(1.04)`;
    }
  },
  { passive: true }
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
);
$$(".reveal").forEach((el) => revealObserver.observe(el));

/* ==========================================================================
   3. SCRAPBOOK ALBUM + DẢI MARQUEE + LIGHTBOX VUỐT QUA LẠI
   ========================================================================== */
(function initGallery() {
  const figures = $$("#gallery .polaroid");
  const lb = $("#lightbox");
  const stage = $("#lbStage");
  const caption = $("#lbCaption");
  const count = $("#lbCount");
  let current = 0;

  function renderSlide(i) {
    current = (i + figures.length) % figures.length;
    const fig = figures[current];
    const photoEl = $(".polaroid__img", fig);
    stage.innerHTML = "";
    const view = document.createElement("div");
    view.className = "photo";
    view.dataset.src = photoEl.dataset.src;
    view.dataset.label = photoEl.dataset.label;
    stage.appendChild(view);
    loadPhoto(view);
    caption.textContent = photoEl.dataset.caption || $("figcaption", fig)?.textContent || "";
    count.textContent = `${current + 1} / ${figures.length}`;
  }

  function openLightbox(i) {
    renderSlide(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = "";
  }

  figures.forEach((fig, idx) => fig.addEventListener("click", () => openLightbox(idx)));
  $$("#photoStrip .strip-thumb").forEach((thumb) => {
    thumb.addEventListener("click", () => openLightbox(Number(thumb.dataset.open || 0)));
  });

  $("#lbPrev").addEventListener("click", () => renderSlide(current - 1));
  $("#lbNext").addEventListener("click", () => renderSlide(current + 1));
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target === stage || e.target.hasAttribute("data-close")) {
      closeLightbox();
    }
  });

  let startX = 0;
  stage.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 45) renderSlide(current + (dx < 0 ? 1 : -1));
  });

  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "ArrowRight") renderSlide(current + 1);
    if (e.key === "ArrowLeft") renderSlide(current - 1);
    if (e.key === "Escape") closeLightbox();
  });
})();

/* ==========================================================================
   4. BẢNG LẬT SỐ ĐẾM NGƯỢC (FLIP CLOCK) & LỊCH THÁNG 12/2026
   ========================================================================== */
(function initCountdown() {
  const target = new Date(CONFIG.weddingDate).getTime();
  const units = {};
  $$("#countdown .flip-card__num").forEach((el) => {
    units[el.dataset.unit] = el;
  });

  function updateUnit(el, val) {
    if (!el || el.textContent === val) return;
    el.textContent = val;
    el.classList.remove("tick");
    void el.offsetWidth;
    el.classList.add("tick");
  }

  function tick() {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff %= 864e5;
    const h = Math.floor(diff / 36e5); diff %= 36e5;
    const m = Math.floor(diff / 6e4); diff %= 6e4;
    const s = Math.floor(diff / 1e3);

    updateUnit(units.d, pad(d));
    updateUnit(units.h, pad(h));
    updateUnit(units.m, pad(m));
    updateUnit(units.s, pad(s));

    if (target - Date.now() <= 0) {
      $("#countdownTitle").textContent = "Hôm nay là ngày chung đôi của Thanh Thuý & Minh Vít! 💍";
      clearInterval(timer);
    }
  }

  tick();
  const timer = setInterval(tick, 1000);
})();

(function initCalendar() {
  const grid = $("#calendar");
  const year = 2026;
  const month = 11; // Tháng 12 (0-indexed)
  const weddingDay = 16;

  ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((dow) => {
    grid.insertAdjacentHTML("beforeend", `<span class="cal-dow">${dow}</span>`);
  });

  const firstOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Thứ Hai = 0
  const totalDays = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstOffset; i++) {
    grid.insertAdjacentHTML("beforeend", `<span></span>`);
  }

  for (let d = 1; d <= totalDays; d++) {
    const col = (firstOffset + d - 1) % 7;
    const classes = ["cal-day", col === 6 ? "is-sun" : "", d === weddingDay ? "is-wedding" : ""]
      .filter(Boolean)
      .join(" ");

    // Khoanh trái tim vẽ tay chuyển động vào ngày 16/12
    const heartSVG =
      d === weddingDay
        ? `<svg class="heart-ring" viewBox="0 0 44 42" aria-hidden="true">
             <path d="M22,36 C12,29 4,22 5,13 C6,7 12,5 17,8 C19.5,9.5 21,12 22,13.5 C23,11.5 25,9 28,7.8 C33.5,5.5 39.5,8.5 39.5,14.5 C39.5,23 30,30 22,36.5" />
           </svg>`
        : "";

    grid.insertAdjacentHTML("beforeend", `<span class="${classes}">${d}${heartSVG}</span>`);
  }

  // Link thêm vào Google Calendar
  const gcal = new URL("https://calendar.google.com/calendar/render");
  gcal.searchParams.set("action", "TEMPLATE");
  gcal.searchParams.set("text", CONFIG.eventTitle);
  gcal.searchParams.set("dates", `${CONFIG.ceremonyStart}/${CONFIG.partyEnd}`);
  gcal.searchParams.set("location", CONFIG.eventPlace);
  gcal.searchParams.set("details", "Lễ Vu Quy 09:30 · Tiệc cưới 11:00. Gia đình rất hân hạnh được đón tiếp!");
  $("#gcalBtn").href = gcal.toString();

  // Tải file lịch .ics cho iPhone / Apple Calendar
  $("#icsBtn").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ThiepCuoiThuTay//VN",
      "BEGIN:VEVENT",
      "UID:thanhthuy-minhvit-20261216@thiepcuoithutay",
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART:${CONFIG.ceremonyStart}`,
      `DTEND:${CONFIG.partyEnd}`,
      `SUMMARY:${CONFIG.eventTitle}`,
      `LOCATION:${CONFIG.eventPlace}`,
      "DESCRIPTION:Lễ Vu Quy 09:30 · Tiệc cưới 11:00",
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      "DESCRIPTION:Ngày mai là đám cưới Thanh Thuý & Minh Vít",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    link.download = "dam-cuoi-thanhthuy-minhvit.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
})();

/* ==========================================================================
   5. THIỆP HỒI ĐÁP — RSVP POSTCARD
   ========================================================================== */
(function initRsvp() {
  const form = $("#rsvpForm");
  const more = $("#rsvpMore");
  const guests = $("#rsvpGuests");
  const done = $("#rsvpDone");

  form.addEventListener("change", (e) => {
    if (e.target.name === "attend") {
      more.classList.toggle("show", e.target.value === "yes");
    }
  });

  $$(".stepper button", form).forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = Math.min(10, Math.max(1, Number(guests.value) + Number(btn.dataset.step)));
      guests.value = next;
    });
  });

  function renderSaved(data) {
    done.hidden = false;
    done.textContent =
      data.attend === "yes"
        ? `✦ Đã nhận thiệp hồi đáp của ${data.name}! Hẹn gặp bạn vào ngày 16.12.2026 nhé 🥂`
        : `✦ Cảm ơn ${data.name} đã gửi hồi âm. Mong được hội ngộ cùng bạn trong dịp gần nhất ♡`;
  }

  const saved = JSON.parse(localStorage.getItem("thutay_rsvp") || "null");
  if (saved) renderSaved(saved);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#rsvpName").value.trim();
    const attend = (form.querySelector("input[name=attend]:checked") || {}).value;
    if (!name) {
      toast("Vui lòng ghi tên của bạn trên thiệp");
      $("#rsvpName").focus();
      return;
    }
    if (!attend) {
      toast("Vui lòng chọn xác nhận tham dự");
      return;
    }

    const data = {
      name,
      attend,
      guests: attend === "yes" ? Number(guests.value) : 0,
      events: attend === "yes" ? $$("input[name=events]:checked", form).map((i) => i.value).join(",") : "",
    };

    localStorage.setItem("thutay_rsvp", JSON.stringify(data));
    sendToSheet("rsvp", data);
    renderSaved(data);
    toast("Đã gửi thiệp hồi đáp thành công ♡");
    if (attend === "yes") confetti(150);
  });
})();

/* ==========================================================================
   7. SỔ LƯU BÚT — MẢNH GIẤY THƯ CHẠY NGANG + THẢ TIM
   ========================================================================== */
(function initWishes() {
  const SUGGESTIONS = [
    "Gửi ngàn lời chúc ngọt ngào nhất đến Thanh Thuý & Minh Vít — trăm năm êm ấm, trọn đời thương nhau! 💕",
    "Chúc hai bạn từ hôm nay viết nên những trang thư hạnh phúc dài thật dài bên mái ấm nhỏ!",
    "Mừng ngày chung đôi! Chúc gia đình nhỏ luôn rộn ràng tiếng cười và bình yên qua năm tháng.",
    "Chúc cô dâu xinh đẹp và chú rể hiền hoà sớm đón thiên thần nhỏ, vạn sự viên mãn như ý! 🥂",
    "Trăm năm tình viên mãn, bạc đầu nghĩa phu thê. Thương chúc hai bạn mãi nắm chặt tay nhau ❤️",
    "Chúc Thuý & Vít mỗi sớm mai thức dậy đều thấy bình yên trong ánh mắt người thương!",
  ];

  const form = $("#wishForm");
  const track = $("#wishTrack");
  const empty = $("#wishEmpty");
  let list = JSON.parse(localStorage.getItem("thutay_wishes") || "[]");
  let liked = JSON.parse(localStorage.getItem("thutay_likes") || "{}");
  let sIdx = Math.floor(Math.random() * SUGGESTIONS.length);

  $("#magicBtn").addEventListener("click", () => {
    $("#wishText").value = SUGGESTIONS[sIdx++ % SUGGESTIONS.length];
    $("#wishText").focus();
  });

  const esc = (str) =>
    str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function noteHTML(item, i) {
    const isLiked = Boolean(liked[item.id]);
    const tilt = ((i % 2 === 0 ? -1.4 : 1.4) + ((i % 3) - 1) * 0.4).toFixed(1);
    return `<article class="wish-note" style="--tilt:${tilt}deg">
      <p class="wish-note__text">“${esc(item.text)}”</p>
      <div class="wish-note__foot">
        <span class="wish-note__author">${esc(item.name)}</span>
        <button type="button" class="wish-note__like ${isLiked ? "liked" : ""}" data-id="${item.id}" aria-label="Thả tim lời chúc">
          <i>${isLiked ? "❤" : "♡"}</i><span>${item.likes || 0}</span>
        </button>
      </div>
    </article>`;
  }

  function renderWishes() {
    empty.hidden = list.length > 0;
    if (!list.length) {
      track.innerHTML = "";
      return;
    }
    const cards = list.map(noteHTML).join("");
    const shouldLoop = list.length >= 2;
    track.innerHTML = shouldLoop ? cards + cards : cards;
    track.style.animation = shouldLoop ? "" : "none";
    track.style.justifyContent = shouldLoop ? "" : "center";
    track.style.width = shouldLoop ? "max-content" : "100%";
    track.style.setProperty("--dur", `${Math.max(24, list.length * 8)}s`);
  }

  track.addEventListener("click", (e) => {
    const btn = e.target.closest(".wish-note__like");
    if (!btn) return;
    const targetWish = list.find((w) => w.id === btn.dataset.id);
    if (!targetWish || liked[targetWish.id]) return;
    targetWish.likes = (targetWish.likes || 0) + 1;
    liked[targetWish.id] = 1;
    localStorage.setItem("thutay_wishes", JSON.stringify(list));
    localStorage.setItem("thutay_likes", JSON.stringify(liked));
    renderWishes();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#wishName").value.trim();
    const text = $("#wishText").value.trim();
    if (!name || !text) {
      toast("Vui lòng nhập tên và lời chúc");
      return;
    }
    const entry = { id: Date.now().toString(36), name, text, likes: 0 };
    list.unshift(entry);
    localStorage.setItem("thutay_wishes", JSON.stringify(list));
    sendToSheet("wish", { name, text });
    $("#wishText").value = "";
    renderWishes();
    toast("Cảm ơn cánh thư chúc phúc của bạn ♡");
    confetti(75);
  });

  renderWishes();
})();

/* ==========================================================================
   8. MODAL PHONG BÌ QUÀ MỪNG QR & NÚT SAO CHÉP
   ========================================================================== */
(function initGiftModal() {
  const modal = $("#giftModal");
  const open = () => {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  $("#giftBtn").addEventListener("click", open);
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.hasAttribute("data-close")) close();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) close();
  });

  $$(".tab", modal).forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".tab", modal).forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      $$(".tabpane", modal).forEach((pane) => {
        pane.classList.toggle("is-active", pane.dataset.pane === tab.dataset.tab);
      });
    });
  });
})();

document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;
  const val = btn.dataset.copy;
  if (!val) {
    toast("Thông tin số tài khoản đang được cập nhật");
    return;
  }
  try {
    await navigator.clipboard.writeText(val);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = val;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  toast(`Đã sao chép: ${val}`);
});

/* ==========================================================================
   PHÁO GIẤY MÀU NƯỚC (CONFETTI HỒNG PHẤN · SAGE · VÀNG CHAMPAGNE)
   ========================================================================== */
function confetti(count = 130, originY = 0.65) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("#confetti");
  const ctx = cv.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;

  const colors = ["#E8D3CB", "#C9A46B", "#8FA58A", "#FBF8F3", "#D49B8E", "#2E3B33"];
  const pieces = Array.from({ length: count }, () => ({
    x: cv.width / 2 + (Math.random() - 0.5) * 90 * dpr,
    y: cv.height * originY,
    vx: (Math.random() - 0.5) * 13 * dpr,
    vy: (-7 - Math.random() * 10) * dpr,
    w: (5 + Math.random() * 6) * dpr,
    h: (7 + Math.random() * 8) * dpr,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.28,
    color: colors[(Math.random() * colors.length) | 0],
  }));

  let frame = 0;
  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (const p of pieces) {
      p.vy += 0.32 * dpr;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot)));
      ctx.restore();
    }
    if (++frame < 175) requestAnimationFrame(loop);
    else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}
