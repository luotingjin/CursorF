/**
 * 营销日历 · 活动分享落地页
 * 通用模板：同一 DOM / 布局，靠平台数据 + CSS 变量换肤。
 * 支持 ?platform=jd|taobao|didi & ?status=ongoing|upcoming|ended
 * 也支持 #jd / #taobao / #didi
 */

const ACTIVITIES = {
  jd: {
    id: "jd",
    brand: "京东",
    mark: "京",
    duration: "共1天",
    title: "京东返场 好价继续",
    support: "好价延续，满199减30",
    offerBig: "8.8折起",
    offerSub: "官方立减",
    timeRange: "11.12 00:00 – 11.12 23:59",
    urgency: {
      ongoing: "今日截止",
      upcoming: "明天 00:00 开抢",
      ended: "活动已结束",
    },
    primaryCta: "去会场",
    secondaryCta: "立即抢优惠",
    deepLink: "https://www.jd.com/",
  },
  taobao: {
    id: "taobao",
    brand: "淘宝",
    mark: "淘",
    duration: "共3天",
    title: "双11返场 捡漏专场",
    support: "返场捡漏，限量补券",
    offerBig: "低至5折",
    offerSub: "会场专享",
    timeRange: "11.12 00:00 – 11.14 23:59",
    urgency: {
      ongoing: "距结束还剩1天",
      upcoming: "今晚 20:00 开场",
      ended: "返场已结束",
    },
    primaryCta: "去会场",
    secondaryCta: "立即抢优惠",
    deepLink: "https://www.taobao.com/",
  },
  didi: {
    id: "didi",
    brand: "滴滴",
    mark: "滴",
    duration: "共30天",
    title: "通勤券包 7折购",
    support: "通勤5折，限新用户首单",
    offerBig: "7折",
    offerSub: "通勤券包",
    timeRange: "11.01 00:00 – 11.30 23:59",
    urgency: {
      ongoing: "距结束还剩17天",
      upcoming: "活动即将开始",
      ended: "券包已售罄",
    },
    primaryCta: "去会场",
    secondaryCta: "立即抢优惠",
    deepLink: "https://www.didiglobal.com/",
  },
};

const STATUS_LABEL = {
  ongoing: "进行中",
  upcoming: "即将开始",
  ended: "已结束",
};

const stage = document.querySelector(".stage");
const statusSelect = document.getElementById("statusSelect");
const toastEl = document.getElementById("toast");
let toastTimer = 0;

function readQuery() {
  const params = new URLSearchParams(window.location.search);
  const hash = (window.location.hash || "").replace("#", "").toLowerCase();
  let platform = (params.get("platform") || hash || "jd").toLowerCase();
  if (!ACTIVITIES[platform]) platform = "jd";
  let status = (params.get("status") || "ongoing").toLowerCase();
  if (!STATUS_LABEL[status]) status = "ongoing";
  return { platform, status };
}

function writeQuery(platform, status, replace = true) {
  const url = new URL(window.location.href);
  url.searchParams.set("platform", platform);
  url.searchParams.set("status", status);
  url.hash = platform;
  const method = replace ? "replaceState" : "pushState";
  history[method]({}, "", url);
}

function showToast(message) {
  toastEl.hidden = false;
  toastEl.textContent = message;
  toastEl.classList.add("is-on");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove("is-on");
  }, 2200);
}

function renderPromoArt(activity) {
  const art = document.getElementById("promoArt");
  art.innerHTML = `
    <div class="promo-art__badge">
      <div class="promo-art__ring"></div>
      <div>
        <div class="promo-art__offer">${activity.offerBig}</div>
        <div class="promo-art__sub">${activity.offerSub}</div>
      </div>
    </div>
  `;
}

function replayReveals() {
  document.querySelectorAll(".reveal").forEach((el) => {
    el.style.animation = "none";
    // force reflow
    void el.offsetWidth;
    el.style.animation = "";
  });
  const offer = document.querySelector(".promo-art__offer");
  if (offer) {
    offer.style.animation = "none";
    void offer.offsetWidth;
    offer.style.animation = "";
  }
}

function applyActivity(platform, status) {
  const activity = ACTIVITIES[platform];
  if (!activity) return;

  stage.dataset.platform = platform;
  stage.dataset.status = status;

  document.getElementById("brandMark").textContent = activity.mark;
  document.getElementById("brandName").textContent = activity.brand;
  document.getElementById("durationTag").textContent = activity.duration;
  document.getElementById("statusPill").textContent = STATUS_LABEL[status];
  document.getElementById("activityTitle").textContent = activity.title;
  document.getElementById("supportCopy").textContent = activity.support;
  document.getElementById("urgencyLine").querySelector(".urgency__text").textContent =
    activity.urgency[status];
  document.getElementById("timeRange").textContent = activity.timeRange;

  const primary = document.getElementById("primaryCta");
  const secondary = document.getElementById("secondaryCta");
  primary.textContent = status === "ended" ? "活动已结束" : activity.primaryCta;
  secondary.textContent = status === "upcoming" ? "预约提醒" : activity.secondaryCta;
  primary.setAttribute("href", activity.deepLink);
  secondary.setAttribute("href", activity.deepLink);

  document.title = `${activity.brand} · ${activity.title}`;
  document.querySelector('meta[name="theme-color"]').setAttribute("content", getComputedStyle(stage).getPropertyValue("--brand").trim() || "#111");

  renderPromoArt(activity);
  replayReveals();

  document.querySelectorAll(".chip").forEach((chip) => {
    const active = chip.dataset.platform === platform;
    chip.classList.toggle("is-active", active);
    chip.setAttribute("aria-selected", active ? "true" : "false");
  });

  if (statusSelect.value !== status) statusSelect.value = status;
}

function bindCtas() {
  const handle = (event) => {
    const status = stage.dataset.status;
    if (status === "ended") {
      event.preventDefault();
      showToast("活动已结束，去看看别的会场吧");
      return;
    }
    if (status === "upcoming" && event.currentTarget.id === "secondaryCta") {
      event.preventDefault();
      showToast("已预约开抢提醒（原型）");
      return;
    }
    // 原型：拦截真实跳转，展示深链意图
    event.preventDefault();
    const brand = ACTIVITIES[stage.dataset.platform].brand;
    showToast(`即将打开「${brand}」会场深链（原型）`);
  };

  document.getElementById("primaryCta").addEventListener("click", handle);
  document.getElementById("secondaryCta").addEventListener("click", handle);
}

function init() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("shot") === "1" || params.get("shot") === "true") {
    document.documentElement.classList.add("shot");
  }

  const initial = readQuery();
  applyActivity(initial.platform, initial.status);
  writeQuery(initial.platform, initial.status, true);
  bindCtas();

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const platform = chip.dataset.platform;
      const status = statusSelect.value;
      applyActivity(platform, status);
      writeQuery(platform, status, false);
    });
  });

  statusSelect.addEventListener("change", () => {
    const platform = stage.dataset.platform;
    const status = statusSelect.value;
    applyActivity(platform, status);
    writeQuery(platform, status, false);
  });

  window.addEventListener("popstate", () => {
    const next = readQuery();
    applyActivity(next.platform, next.status);
  });
}

init();
