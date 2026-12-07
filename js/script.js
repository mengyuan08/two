// ===== 多页面共享脚本 =====
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page || "home";

  // ===== 移动端菜单 =====
  const menuBtn = document.getElementById("menuBtn");
  const navLinksBox = document.getElementById("navLinks");
  if (menuBtn && navLinksBox) {
    menuBtn.addEventListener("click", () => navLinksBox.classList.toggle("open"));
    navLinksBox.querySelectorAll("a").forEach(a =>
      a.addEventListener("click", () => navLinksBox.classList.remove("open"))
    );
  }

  // ===== 滚动渐显 =====
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    });
  }, { threshold: .12 });
  function observeReveals() {
    document.querySelectorAll(".reveal:not(.visible)").forEach(el => observer.observe(el));
  }

  // ===== 帷幕：点击缎带拉开，露出文章 =====
  document.querySelectorAll(".curtain-cord").forEach(cord => {
    const curtain = cord.closest(".curtain");
    if (!curtain) return;
    cord.addEventListener("click", e => {
      e.preventDefault();
      curtain.classList.add("opened");
      cord.blur();
      window.scrollTo({ top: 0, behavior: "auto" });
    });
  });

  // ===== 画廊总览：S 型随机排列 =====
  const galleryGrid = document.getElementById("galleryGrid");
  if (galleryGrid) {
    const galleryItems = [...galleryGrid.querySelectorAll(".ph-wrap")];
    for (let i = galleryItems.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [galleryItems[i], galleryItems[j]] = [galleryItems[j], galleryItems[i]];
      galleryGrid.appendChild(galleryItems[i]);
    }
  }

  // ===== 点击图片特效（首页精选瞬间） =====
  const fxOverlay = document.getElementById("fxOverlay");
  const fxStage = document.getElementById("fxStage");
  let fxTimer = null, fxDelayTimer = null;

  const GULL_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 18'><path d='M2 12 Q11 2 22 12 Q33 2 42 12' stroke='#ffffff' stroke-width='2.2' fill='none' stroke-linecap='round'/></svg>";
  const FX_BG_CLASS = {
    seagull: "fx-bg-seagull",
    mist: "fx-bg-mist",
    snowmountain: "fx-bg-snow",
    prayerflag: "fx-bg-flag"
  };
  const FX_BG_CLASSES = ["fx-bg-seagull", "fx-bg-mist", "fx-bg-snow", "fx-bg-flag"];

  const fxBuilders = {
    seagull() {
      const tops = [20, 34, 48, 28, 42];
      const sizes = [44, 32, 38, 30, 36];
      tops.forEach((t, i) => {
        const g = document.createElement("div");
        g.className = "gull";
        g.style.top = t + "%";
        g.style.width = sizes[i] + "px";
        g.style.height = (sizes[i] * 0.44) + "px";
        g.style.animationDelay = (i * 0.35) + "s";
        g.innerHTML = GULL_SVG;
        fxStage.appendChild(g);
      });
    },
    mist() {
      const specs = [
        { left: "12%", w: 360, h: 220, d: 0 },
        { left: "38%", w: 400, h: 250, d: .5 },
        { left: "64%", w: 320, h: 210, d: .9 }
      ];
      specs.forEach(s => {
        const m = document.createElement("div");
        m.className = "mist";
        m.style.left = s.left;
        m.style.width = s.w + "px";
        m.style.height = s.h + "px";
        m.style.animationDelay = s.d + "s";
        fxStage.appendChild(m);
      });
    },
    snowmountain() { /* 背景实拍雪山图已由 FX_BG 铺底 */ },
    prayerflag() { fxOverlay.classList.add("fx-wind"); }
  };

  function openFx(type) {
    clearTimeout(fxTimer);
    clearTimeout(fxDelayTimer);
    fxStage.innerHTML = "";
    fxOverlay.classList.remove("fx-wind", ...FX_BG_CLASSES);
    if (FX_BG_CLASS[type]) fxOverlay.classList.add(FX_BG_CLASS[type]);
    fxOverlay.classList.remove("show");
    fxDelayTimer = setTimeout(() => {
      if (fxBuilders[type]) fxBuilders[type]();
      fxOverlay.classList.add("show");
      fxTimer = setTimeout(closeFx, 4600);
    }, 1000);
  }
  function closeFx() {
    fxOverlay.classList.remove("show", "fx-wind", ...FX_BG_CLASSES);
    clearTimeout(fxTimer);
    clearTimeout(fxDelayTimer);
    setTimeout(() => { fxStage.innerHTML = ""; }, 300);
  }
  if (fxOverlay) fxOverlay.addEventListener("click", closeFx);
  document.querySelectorAll(".feature-grid .ph[data-fx]").forEach(card => {
    card.addEventListener("click", () => openFx(card.dataset.fx));
  });

  // ===== 首页点击 · 小飞机特效 =====
  const PLANE_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M2 12 L22 3 L14 21 L11 14 Z' fill='#3d7ea6' stroke='#2a5d8c' stroke-width='1' stroke-linejoin='round'/></svg>";
  function spawnPlane(x, y) {
    const wrap = document.createElement("div");
    const left = Math.random() < .5;
    wrap.className = "plane-burst" + (left ? " to-left" : "");
    wrap.style.left = x + "px";
    wrap.style.top = y + "px";
    wrap.style.setProperty("--dx", (left ? -120 : 120) + "px");
    wrap.style.setProperty("--dy", (-150 - Math.random() * 40) + "px");
    wrap.innerHTML = "<div class='plane-trail'></div><div class='plane'>" + PLANE_SVG + "</div>";
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1300);
  }

  // ===== 画廊点击 · 小星星特效 =====
  const STAR_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 2l2.4 6.9 7.1.3-5.6 4.5 1.9 7-5.8-4.3-5.8 4.3 1.9-7L2.5 9.2l7.1-.3z' fill='{c}'/></svg>";
  function spawnStars(x, y) {
    const wrap = document.createElement("div");
    wrap.className = "star-burst";
    wrap.style.left = x + "px";
    wrap.style.top = y + "px";
    const n = 7;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("div");
      const size = 10 + Math.random() * 12;
      const ang = Math.random() * Math.PI * 2;
      const dist = 30 + Math.random() * 55;
      const sx = Math.cos(ang) * dist;
      const sy = Math.sin(ang) * dist - 20;
      const sr = (Math.random() < .5 ? -1 : 1) * (30 + Math.random() * 60);
      const c = Math.random() < .5 ? "#ffd97a" : "#ffffff";
      s.className = "star";
      s.style.width = size + "px";
      s.style.height = size + "px";
      s.style.setProperty("--sx", sx + "px");
      s.style.setProperty("--sy", sy + "px");
      s.style.setProperty("--sr", sr + "deg");
      s.innerHTML = STAR_SVG.replace("{c}", c);
      wrap.appendChild(s);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 950);
  }

  document.addEventListener("click", e => {
    const skip = e.target.closest("a,button,input,textarea,form,.feature-grid .ph[data-fx]");
    if (skip) return;
    if (page === "home") spawnPlane(e.clientX, e.clientY);
    else if (page === "gallery") spawnStars(e.clientX, e.clientY);
  });

  // ===== 留言表单（前端占位，不提交后端） =====
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      alert("留言已记录（演示页面，未连接后端）。感谢你的来信！");
      e.target.reset();
    });
  }

  observeReveals();
});
