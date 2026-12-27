// شاشة العد التنازلي للسنة الجديدة (ملف مستقل)
(function () {
  const NAME = "Raneem";
  const TARGET = new Date(2027, 0, 1, 0, 0, 0); // 1 يناير 2027 الساعة 12:00 بالليل
  const MESSAGE = "كل ثانية بتعدي، بحبك أكتر وبستنى نبدأ سنتنا الجديدة سوا";
  if (Date.now() >= TARGET) return;

  const font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:wght@600&family=Montserrat:wght@300;400&family=Cairo:wght@400&display=swap";
  document.head.appendChild(font);

  const style = document.createElement("style");
  style.textContent = `
  #ny{position:fixed;inset:0;z-index:100;overflow-y:auto;overflow-x:hidden;display:flex;text-align:center;color:#fbeee0;direction:ltr;
    background:radial-gradient(circle at 50% 0%,#6a1420,#3a080d 55%,#1c0305);transition:opacity 1s}
  #ny .in{margin:auto;padding:28px 14px;width:100%;max-width:520px;position:relative}
  #ny .seal{width:84px;height:84px;margin:0 auto 18px;border-radius:50%;cursor:pointer;font-size:40px;line-height:84px;color:#ffd9dc;
    background:radial-gradient(circle at 35% 30%,#c22432,#6e0d17);border:3px solid #d9a85c;animation:nyBeat 1.4s infinite}
  #ny h1{font:400 clamp(38px,11vw,58px)/1.25 'Great Vibes',cursive;text-shadow:0 0 18px rgba(255,200,140,.45)}
  #ny .sub{font:300 12px 'Montserrat',sans-serif;letter-spacing:2px;opacity:.75;margin:10px 0 26px}
  #ny .row{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  #ny .box{padding:16px 0 12px;border-radius:18px;border:1px solid rgba(233,190,120,.45);background:rgba(255,255,255,.06);box-shadow:0 10px 24px rgba(0,0,0,.35)}
  #ny .box b{display:block;font:600 clamp(32px,10vw,46px) 'Cormorant Garamond',serif;font-variant-numeric:lining-nums tabular-nums}
  #ny .box span{font:400 10px 'Montserrat',sans-serif;letter-spacing:2px;opacity:.7}
  #ny .box b.tick{animation:nyTick .5s ease-out}
  #ny .msg{font:400 18px/2 'Cairo',sans-serif;direction:rtl;margin:28px 0 12px}
  #ny .lock{font:300 10px 'Montserrat',sans-serif;letter-spacing:3px;opacity:.55}
  #ny i{position:fixed;bottom:-30px;font-style:normal;color:#e8707c;animation:nyUp linear infinite;pointer-events:none}
  @keyframes nyBeat{0%,40%,100%{transform:scale(1)}20%{transform:scale(1.1)}}
  @keyframes nyTick{from{transform:translateY(-8px);opacity:.2}}
  @keyframes nyUp{0%{opacity:0}15%{opacity:.5}100%{transform:translateY(-105vh) rotate(30deg);opacity:0}}`;
  document.head.appendChild(style);

  const el = document.createElement("div");
  el.id = "ny";
  el.innerHTML = `<div class="in">
    <div class="seal">♥</div>
    <h1>Counting down to<br>New Year</h1>
    <div class="sub">For ${NAME} • Unlocks Jan 1, 2027</div>
    <div class="row">${["DAYS", "HOURS", "MINS", "SECS"].map((l) => `<div class="box"><b>00</b><span>${l}</span></div>`).join("")}</div>
    <div class="msg">${MESSAGE}</div>
    <div class="lock">LOCKED UNTIL NEW YEAR'S MIDNIGHT</div>
  </div>`;
  for (let i = 0; i < 14; i++) {
    const h = document.createElement("i");
    h.textContent = "♥";
    h.style.cssText = `left:${Math.random() * 100}%;font-size:${10 + Math.random() * 16}px;animation-duration:${7 + Math.random() * 7}s;animation-delay:${Math.random() * 7}s`;
    el.appendChild(h);
  }
  document.body.appendChild(el);

  const nums = el.querySelectorAll(".box b");
  let timer;
  function unlock() {
    clearInterval(timer);
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 1000);
  }
  function tick() {
    const s = Math.ceil((TARGET - Date.now()) / 1000);
    if (s <= 0) return unlock();
    [s / 86400, (s / 3600) % 24, (s / 60) % 60, s % 60].forEach((v, i) => {
      const t = String(Math.floor(v)).padStart(2, "0");
      if (nums[i].textContent === t) return;
      nums[i].textContent = t;
      nums[i].classList.remove("tick");
      void nums[i].offsetWidth;
      nums[i].classList.add("tick");
    });
  }
  // للتجربة: دوس على القلب 5 مرات
  let taps = 0;
  el.querySelector(".seal").addEventListener("click", () => { if (++taps === 5) unlock(); });
  timer = setInterval(tick, 1000);
  tick();
})();
