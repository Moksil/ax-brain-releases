// 소개 페이지 방문 통계(Google Analytics 4). 안내와 끄는 버튼은 /privacy/ 에 있다.
// 관리 화면(/admin)에는 넣지 않는다. 같은 주소라 바깥 스크립트가 로그인 표시를 읽을 수 있다.
(() => {
  const ID = "G-KPFY87Q4XD";
  const KEY = "chagok-no-analytics";

  const refused = () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  };
  // 유럽은 먼저 동의를 받아야 해서 아예 모으지 않는다.
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const europe = /^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe))/.test(zone);
  const signal = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";

  const forget = () => {
    for (const pair of document.cookie.split("; ")) {
      const name = pair.split("=")[0];
      if (!/^_ga(_|$)/.test(name)) continue;
      // GA는 쿠키를 도메인 단위로 둔다. 도메인을 함께 적어야 지워진다.
      document.cookie = `${name}=; path=/; domain=${location.hostname}; max-age=0`;
    }
  };

  window.chagokStats = {
    state: () => (refused() ? "refused" : europe || signal ? "blocked" : "on"),
    refuse() {
      localStorage.setItem(KEY, "1");
      window[`ga-disable-${ID}`] = true;
      forget();
    },
    allow() {
      localStorage.removeItem(KEY);
      location.reload();
    },
  };

  if (refused()) forget();
  if (!ID || window.chagokStats.state() !== "on" || location.hostname !== "moksil.github.io") return;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  gtag("js", new Date());
  gtag("config", ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: 60 * 60 * 24 * 400,
    cookie_update: false,
  });
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(tag);

  document.addEventListener("click", (e) => {
    const link = e.target.closest?.("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (/\.dmg$|\.exe$/.test(href)) {
      gtag("event", href.endsWith(".dmg") ? "download_mac" : "download_windows", {
        place: link.closest("#facts") ? "bottom" : "top",
      });
    } else if (link.closest(".top nav")) {
      gtag("event", "menu_click", { target: href });
    }
  });

  // 어느 칸까지 읽었는지. 칸마다 한 번만 센다.
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        seen.unobserve(entry.target);
        gtag("event", `view_${entry.target.id}`);
      }
    },
    { rootMargin: "0px 0px -40% 0px" },
  );
  for (const section of document.querySelectorAll("section[id]")) seen.observe(section);

  // 스크롤 90%는 GA가 스스로 센다.
  const marks = [25, 50, 75];
  const onScroll = () => {
    const room = document.documentElement.scrollHeight - innerHeight;
    if (room <= 0) return;
    while (marks.length && (scrollY / room) * 100 >= marks[0]) gtag("event", `scroll_${marks.shift()}`);
    if (!marks.length) removeEventListener("scroll", onScroll);
  };
  addEventListener("scroll", onScroll, { passive: true });
})();
