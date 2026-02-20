import React, { useEffect, useMemo, useRef, useState } from "react";
import "./styles.css";
import "ol/ol.css";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import OSM from "ol/source/OSM";
import VectorSource from "ol/source/Vector";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { fromLonLat } from "ol/proj";
import { Circle as CircleStyle, Fill, Stroke, Style } from "ol/style";
import Text from "ol/style/Text";
import { defaults as defaultControls } from "ol/control";

const MENUS = ["홈", "플랫폼소개", "체험탐색", "예약센터", "안전정보", "파트너허브", "알림마당"];
const NAV_GROUPS = [
  { label: "홈", items: ["홈"] },
  { label: "플랫폼", items: ["플랫폼소개"] },
  { label: "서비스", items: ["체험탐색", "예약센터", "안전정보"] },
  { label: "협력", items: ["파트너허브"] },
  { label: "소식", items: ["알림마당"] }
];
const MENU_META = {
  홈: "통합검색, 최근소식, 주요서비스를 확인하는 메인 화면",
  플랫폼소개: "통영 복합해양레저관광도시를 위한 통합 운영 방향",
  체험탐색: "요트·해양레저 체험을 지도와 조건 필터로 탐색",
  예약센터: "입점형 예약과 외부 예약 연계를 통합 운영",
  안전정보: "기상·해양 데이터를 기반으로 실시간 안전 판단",
  파트너허브: "공공-민간 파트너 연계와 입점 신청 관리",
  알림마당: "플랫폼 공지, 안전 안내, 입점 소식 제공"
};

const tongyeongCenter = { lat: 34.8544, lon: 128.4332 };

const initialExperiences = [
  {
    id: "exp-1",
    name: "도남 마리나 요트 선셋 투어",
    type: "요트",
    zone: "도남동",
    status: "운영중",
    provider: "통영 마리나 협동조합",
    bookingLink: "https://example.com/yacht-sunset",
    x: 21,
    y: 35,
    price: 79000
  },
  {
    id: "exp-2",
    name: "한산도 카약·스노클 체험",
    type: "해양체험",
    zone: "한산권역",
    status: "운영중",
    provider: "블루웨이브 레저",
    bookingLink: "https://example.com/kayak-snorkel",
    x: 56,
    y: 32,
    price: 54000
  },
  {
    id: "exp-3",
    name: "야간 해상 드론쇼 크루즈",
    type: "레저시설",
    zone: "중심항",
    status: "준비중",
    provider: "통영 해양관광센터",
    bookingLink: "https://example.com/drone-cruise",
    x: 44,
    y: 60,
    price: 45000
  },
  {
    id: "exp-4",
    name: "고령층 맞춤 해양치유 레저",
    type: "해양체험",
    zone: "도남동",
    status: "운영중",
    provider: "통영 치유 레포츠랩",
    bookingLink: "https://example.com/healing-marine",
    x: 75,
    y: 47,
    price: 39000
  }
];

const initialPartners = [
  {
    id: "pt-1",
    name: "통영 해양관광센터",
    role: "공공",
    zone: "중심항",
    value: "권역별 시설 및 운영 데이터 제공"
  },
  {
    id: "pt-2",
    name: "도남 베이 리조트",
    role: "리조트",
    zone: "도남동",
    value: "체류형 관광 패키지 연계"
  },
  {
    id: "pt-3",
    name: "블루웨이브 레저",
    role: "민간",
    zone: "한산권역",
    value: "소규모 체험 상품 실시간 판매"
  }
];

const initialNotices = [
  {
    id: "nt-1",
    category: "공지",
    title: "도남동 권역 MVP 시범 운영 안내",
    date: "2026-03-04"
  },
  {
    id: "nt-2",
    category: "안전",
    title: "주말 풍속 상승 예보에 따른 일부 프로그램 조정",
    date: "2026-03-07"
  },
  {
    id: "nt-3",
    category: "입점",
    title: "소규모 사업자 입점 신청 접수 시작",
    date: "2026-03-10"
  }
];

const newsItems = [
  {
    id: "news-1",
    title: "통영 도남동 권역, 해양레저 디지털 전환 시범사업 본격화",
    date: "2026-03-11"
  },
  {
    id: "news-2",
    title: "복합해양레저관광도시 연계 협의체 출범",
    date: "2026-03-08"
  },
  {
    id: "news-3",
    title: "해양 안전지표 서비스 고도화 계획 발표",
    date: "2026-03-06"
  }
];

const popularKeywords = [
  "도남동 요트",
  "통영 해양체험",
  "기상 안전지표",
  "입점 신청",
  "주말 체험"
];

const roadmap = [
  {
    step: "1단계",
    title: "도남동 해양레저권역 MVP",
    detail: "통합 탐색·예약·안전정보 핵심 기능 실증"
  },
  {
    step: "2단계",
    title: "숙박권역·민간 투자시설 확장",
    detail: "체류형 관광과 연계된 해양레저 경험 강화"
  },
  {
    step: "3단계",
    title: "타 도시 확산",
    detail: "통영 운영 경험 기반으로 여수·포항 등 확장"
  }
];

function getWeatherLabel(code) {
  if ([0, 1].includes(code)) return "맑음";
  if ([2, 3].includes(code)) return "구름";
  if ([45, 48].includes(code)) return "안개";
  if ([51, 53, 55, 61, 63, 65].includes(code)) return "비";
  if ([71, 73, 75].includes(code)) return "눈";
  return "변동";
}

function getSafetyLevel(windSpeed, waveHeight) {
  if (windSpeed >= 12 || waveHeight >= 1.2) return { level: "주의", color: "warn" };
  if (windSpeed >= 8 || waveHeight >= 0.8) return { level: "관심", color: "caution" };
  return { level: "양호", color: "good" };
}

function getMarkerMeta(type, isActive) {
  if (type === "요트") {
    return {
      symbol: "⛵",
      fill: isActive ? "#003b8f" : "#0b63ce",
      stroke: isActive ? "#ffffff" : "#dbeafe"
    };
  }
  if (type === "해양체험") {
    return {
      symbol: "🌊",
      fill: isActive ? "#0a7d74" : "#14b8a6",
      stroke: isActive ? "#ffffff" : "#d1fae5"
    };
  }
  return {
    symbol: "🎯",
    fill: isActive ? "#7a2e00" : "#f97316",
    stroke: isActive ? "#ffffff" : "#ffedd5"
  };
}

export default function App() {
  const [activeMenu, setActiveMenu] = useState("홈");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [homeNoticeTab, setHomeNoticeTab] = useState("공지사항");
  const [homeSnsTab, setHomeSnsTab] = useState("유튜브");
  const [mapReady, setMapReady] = useState(false);

  const [experiences, setExperiences] = useState(initialExperiences);
  const [partners, setPartners] = useState(initialPartners);
  const [notices, setNotices] = useState(initialNotices);

  const [selectedId, setSelectedId] = useState(initialExperiences[0].id);
  const [typeFilter, setTypeFilter] = useState("전체");
  const [zoneFilter, setZoneFilter] = useState("전체");
  const [statusFilter, setStatusFilter] = useState("전체");

  const [reservationMode, setReservationMode] = useState("입점형");
  const [requests, setRequests] = useState([]);
  const [reservationForm, setReservationForm] = useState({
    name: "",
    phone: "",
    date: "",
    people: ""
  });

  const [providerForm, setProviderForm] = useState({
    name: "",
    zone: "도남동",
    contact: "",
    bookingLink: ""
  });

  const [noticeForm, setNoticeForm] = useState({
    category: "공지",
    title: ""
  });

  const [weather, setWeather] = useState({
    loading: true,
    temperature: null,
    windSpeed: null,
    waveHeight: null,
    weatherLabel: "확인중",
    source: "open-meteo"
  });
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const vectorSourceRef = useRef(null);

  const zones = useMemo(() => ["전체", ...new Set(experiences.map((v) => v.zone))], [experiences]);

  const filteredExperiences = useMemo(() => {
    return experiences.filter((item) => {
      if (typeFilter !== "전체" && item.type !== typeFilter) return false;
      if (zoneFilter !== "전체" && item.zone !== zoneFilter) return false;
      if (statusFilter !== "전체" && item.status !== statusFilter) return false;
      return true;
    });
  }, [experiences, typeFilter, zoneFilter, statusFilter]);

  const selectedExperience =
    experiences.find((item) => item.id === selectedId) || filteredExperiences[0] || experiences[0];

  useEffect(() => {
    if (!selectedExperience) return;
    setSelectedId(selectedExperience.id);
  }, [selectedExperience]);

  useEffect(() => {
    async function loadWeather() {
      try {
        const forecastUrl =
          `https://api.open-meteo.com/v1/forecast?latitude=${tongyeongCenter.lat}&longitude=${tongyeongCenter.lon}` +
          "&current=temperature_2m,wind_speed_10m,weather_code";
        const marineUrl =
          `https://marine-api.open-meteo.com/v1/marine?latitude=${tongyeongCenter.lat}&longitude=${tongyeongCenter.lon}` +
          "&hourly=wave_height";

        const [forecastRes, marineRes] = await Promise.all([fetch(forecastUrl), fetch(marineUrl)]);
        const forecast = await forecastRes.json();
        const marine = await marineRes.json();

        const wave = Array.isArray(marine?.hourly?.wave_height)
          ? marine.hourly.wave_height.find((value) => typeof value === "number")
          : null;

        setWeather({
          loading: false,
          temperature: forecast?.current?.temperature_2m ?? null,
          windSpeed: forecast?.current?.wind_speed_10m ?? null,
          waveHeight: wave,
          weatherLabel: getWeatherLabel(forecast?.current?.weather_code ?? null),
          source: "open-meteo"
        });
      } catch {
        setWeather({
          loading: false,
          temperature: 18,
          windSpeed: 7.2,
          waveHeight: 0.6,
          weatherLabel: "데이터 연결 대기",
          source: "fallback"
        });
      }
    }

    loadWeather();
  }, []);

  useEffect(() => {
    if (activeMenu !== "체험탐색") return;
    if (!mapContainerRef.current || mapRef.current) return;

    const vectorSource = new VectorSource();
    const vectorLayer = new VectorLayer({ source: vectorSource });

    const map = new Map({
      target: mapContainerRef.current,
      layers: [
        new TileLayer({ source: new OSM() }),
        vectorLayer
      ],
      view: new View({
        center: fromLonLat([tongyeongCenter.lon, tongyeongCenter.lat]),
        zoom: 12
      }),
      controls: defaultControls()
    });

    map.on("singleclick", (evt) => {
      map.forEachFeatureAtPixel(evt.pixel, (feature) => {
        const id = feature.get("id");
        if (id) setSelectedId(id);
        return true;
      });
    });

    vectorSourceRef.current = vectorSource;
    mapRef.current = map;
    setMapReady(true);

    return () => {
      map.setTarget(undefined);
      mapRef.current = null;
      vectorSourceRef.current = null;
      setMapReady(false);
    };
  }, [activeMenu]);

  useEffect(() => {
    if (!mapRef.current || !vectorSourceRef.current) return;
    const source = vectorSourceRef.current;
    source.clear();

    const toLatLng = (item) => ({
      lat: tongyeongCenter.lat + (50 - item.y) * 0.0012,
      lng: tongyeongCenter.lon + (item.x - 50) * 0.0018
    });

    filteredExperiences.forEach((item) => {
      const { lat, lng } = toLatLng(item);
      const isActive = selectedExperience?.id === item.id;
      const markerMeta = getMarkerMeta(item.type, isActive);
      const feature = new Feature({
        geometry: new Point(fromLonLat([lng, lat]))
      });
      feature.set("id", item.id);

      feature.setStyle(
        new Style({
          image: new CircleStyle({
            radius: isActive ? 15 : 13,
            fill: new Fill({ color: markerMeta.fill }),
            stroke: new Stroke({ color: markerMeta.stroke, width: isActive ? 3 : 2 })
          }),
          text: new Text({
            text: markerMeta.symbol,
            font: isActive ? "16px sans-serif" : "14px sans-serif",
            fill: new Fill({ color: "#ffffff" }),
            offsetY: 1
          })
        })
      );

      source.addFeature(feature);
    });

    const features = source.getFeatures();
    if (features.length > 0) {
      mapRef.current.getView().fit(source.getExtent(), {
        padding: [36, 36, 36, 36],
        maxZoom: 13,
        duration: 250
      });
    } else {
      mapRef.current.getView().setCenter(fromLonLat([tongyeongCenter.lon, tongyeongCenter.lat]));
      mapRef.current.getView().setZoom(12);
    }
  }, [filteredExperiences, selectedExperience]);

  useEffect(() => {
    if (activeMenu !== "체험탐색" || !mapRef.current) return;
    const t = setTimeout(() => {
      mapRef.current?.updateSize();
    }, 60);
    return () => clearTimeout(t);
  }, [activeMenu]);

  const safety = getSafetyLevel(weather.windSpeed ?? 0, weather.waveHeight ?? 0);

  function handleLoginToggle() {
    setIsLoggedIn((prev) => !prev);
  }

  function handleGoHome() {
    setActiveMenu("홈");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSearch(event) {
    event.preventDefault();
    const keyword = searchText.trim();
    if (!keyword) return;
    if (keyword.includes("예약")) setActiveMenu("예약센터");
    else if (keyword.includes("안전") || keyword.includes("기상")) setActiveMenu("안전정보");
    else if (keyword.includes("입점") || keyword.includes("파트너")) setActiveMenu("파트너허브");
    else setActiveMenu("체험탐색");
  }

  const homeNoticeRows =
    homeNoticeTab === "공지사항"
      ? notices
      : homeNoticeTab === "보도자료"
        ? newsItems
        : [
            { id: "nl-1", title: "BLUE PORT 월간 운영 브리프 (3월호)", date: "2026-03-12" },
            { id: "nl-2", title: "통영 해양레저 운영 인사이트 리포트", date: "2026-03-05" },
            { id: "nl-3", title: "파트너 허브 신규 기능 업데이트", date: "2026-02-28" }
          ];

  const snsVideoMap = {
    유튜브: "https://www.youtube.com/embed/aqz-KE-bpKQ",
    블로그: "https://www.youtube.com/embed/ScMzIvxBSi4",
    인스타그램: "https://www.youtube.com/embed/dQw4w9WgXcQ"
  };

  function handleReservationSubmit(event) {
    event.preventDefault();
    if (!selectedExperience) return;

    const newRequest = {
      id: `req-${Date.now()}`,
      experienceName: selectedExperience.name,
      mode: reservationMode,
      ...reservationForm,
      status: "접수완료"
    };

    setRequests((prev) => [newRequest, ...prev]);
    setReservationForm({ name: "", phone: "", date: "", people: "" });
  }

  function handleProviderSubmit(event) {
    event.preventDefault();
    if (!providerForm.name || !providerForm.contact) return;

    const newPartner = {
      id: `pt-${Date.now()}`,
      name: providerForm.name,
      role: "민간",
      zone: providerForm.zone,
      value: `연락처 ${providerForm.contact} · 신규 입점 신청`
    };

    setPartners((prev) => [newPartner, ...prev]);

    if (providerForm.bookingLink) {
      const newExperience = {
        id: `exp-${Date.now()}`,
        name: `${providerForm.name} 체험상품 (등록 대기)`,
        type: "해양체험",
        zone: providerForm.zone,
        status: "준비중",
        provider: providerForm.name,
        bookingLink: providerForm.bookingLink,
        x: 25 + Math.floor(Math.random() * 50),
        y: 20 + Math.floor(Math.random() * 60),
        price: 0
      };
      setExperiences((prev) => [newExperience, ...prev]);
    }

    setProviderForm({ name: "", zone: "도남동", contact: "", bookingLink: "" });
  }

  function handleNoticeSubmit(event) {
    event.preventDefault();
    if (!noticeForm.title.trim()) return;
    const newNotice = {
      id: `nt-${Date.now()}`,
      category: noticeForm.category,
      title: noticeForm.title.trim(),
      date: new Date().toISOString().slice(0, 10)
    };
    setNotices((prev) => [newNotice, ...prev]);
    setNoticeForm({ category: "공지", title: "" });
  }

  return (
    <>
      <header className="site-header">
        <div className="utility-bar">
          <div className="wrap utility-inner">
            <span>해양레저관광 통합 플랫폼</span>
            <div className="utility-links">
              <a href="#">플랫폼맵</a>
              <a href="#">이용안내</a>
              <a href="#">고객센터</a>
            </div>
          </div>
        </div>
        <div className="topbar wrap">
          <button type="button" className="logo-wrap logo-button" onClick={handleGoHome} aria-label="첫 화면으로 이동">
            <div className="logo-mark">BP</div>
            <div>
              <p className="logo-title">BLUE PORT TONGYEONG</p>
              <p className="logo-sub">요트·해양레저 통합 플랫폼</p>
            </div>
          </button>

          <div className="auth-area">
            <button type="button" className="login-btn" onClick={handleLoginToggle}>
              {isLoggedIn ? "로그아웃" : "로그인"}
            </button>
          </div>
        </div>

        <nav className="menu-bar">
          <div className="wrap menu-inner">
            {NAV_GROUPS.map((group) => (
              <div className="nav-group" key={group.label}>
                <button
                  type="button"
                  className={group.items.includes(activeMenu) ? "menu-btn active" : "menu-btn"}
                  onClick={() => setActiveMenu(group.items[0])}
                >
                  {group.label}
                </button>
                {group.items.length > 1 && (
                  <div className="dropdown">
                    {group.items.map((item) => (
                      <button
                        type="button"
                        key={item}
                        className={activeMenu === item ? "dropdown-item active" : "dropdown-item"}
                        onClick={() => setActiveMenu(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </nav>
      </header>

      <main className="wrap page-body">
        {activeMenu !== "홈" && (
          <section className="page-head">
            <h1>{activeMenu}</h1>
            <p>{MENU_META[activeMenu]}</p>
          </section>
        )}

        {activeMenu === "홈" && (
          <>
            <section className="home-hero panel">
              <div className="hero-search-bar">
                <h2>통합검색</h2>
                <div className="keyword-inline">
                  <strong>인기 검색어</strong>
                  {popularKeywords.slice(0, 3).map((keyword) => (
                    <button key={keyword} type="button" className="keyword" onClick={() => setSearchText(keyword)}>
                      {keyword}
                    </button>
                  ))}
                </div>
              </div>
              <form className="search-row" onSubmit={handleSearch}>
                <input
                  placeholder="체험, 예약, 안전정보, 공지 등을 검색하세요."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
                <button type="submit">검색</button>
              </form>

              <div className="hero-main">
                <aside className="hero-side-list">
                  {notices.slice(0, 5).map((notice, index) => (
                    <button
                      key={notice.id}
                      type="button"
                      className={index === 0 ? "hero-side-item active" : "hero-side-item"}
                    >
                      {notice.title}
                    </button>
                  ))}
                </aside>

                <article className="hero-banner">
                  <p className="banner-sub">BLUE PORT TONGYEONG</p>
                  <h3>통영 복합해양레저관광도시 통합 플랫폼 고도화</h3>
                  <p>
                    체험 탐색, 예약 연계, 기상·해양 안전정보, 공공-민간 파트너 연계를
                    단일 플랫폼으로 운영합니다.
                  </p>
                  <button type="button" className="banner-cta" onClick={() => setActiveMenu("플랫폼소개")}>
                    자세히 보기
                  </button>
                </article>
              </div>
            </section>

            <section className="home-service panel">
              <div className="service-head">
                <h2>주요 서비스 바로가기</h2>
              </div>
              <div className="service-layout">
                <article className="service-find">
                  <h3>찾아보고</h3>
                  <div className="service-links">
                    {MENUS.filter((menu) => menu !== "홈").map((menu) => (
                      <button type="button" key={menu} className="service-link" onClick={() => setActiveMenu(menu)}>
                        {menu}
                      </button>
                    ))}
                  </div>
                </article>
                <div className="service-actions">
                  <article>
                    <h4>물어보고</h4>
                    <p>문의·상담 메뉴에서 운영 문의를 접수하세요.</p>
                  </article>
                  <article>
                    <h4>신청하고</h4>
                    <p>체험예약 및 파트너 입점 신청을 진행하세요.</p>
                  </article>
                  <article>
                    <h4>추천받고</h4>
                    <p>안전지표와 인기 체험을 기반으로 추천받으세요.</p>
                  </article>
                </div>
              </div>
            </section>

            <section className="home-news-sns">
              <article className="panel">
                <div className="section-tab-head">
                  <h2>BLUE PORT 소식</h2>
                  <div className="mini-tabs">
                    {["공지사항", "보도자료", "뉴스레터"].map((tab) => (
                      <button
                        type="button"
                        key={tab}
                        className={homeNoticeTab === tab ? "mini-tab active" : "mini-tab"}
                        onClick={() => setHomeNoticeTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="line-list">
                  {homeNoticeRows.map((row) => (
                    <button type="button" key={row.id} className="line-item">
                      <span>{row.title}</span>
                      <span>{row.date}</span>
                    </button>
                  ))}
                </div>
              </article>

              <article className="panel">
                <div className="section-tab-head">
                  <h2>공식 SNS</h2>
                  <div className="mini-tabs">
                    {["유튜브", "블로그", "인스타그램"].map((tab) => (
                      <button
                        type="button"
                        key={tab}
                        className={homeSnsTab === tab ? "mini-tab active" : "mini-tab"}
                        onClick={() => setHomeSnsTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sns-grid">
                  <iframe
                    title={homeSnsTab}
                    src={snsVideoMap[homeSnsTab]}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </article>
            </section>

            <section className="panel home-intro-icons">
              <h2>BLUE PORT 소개</h2>
              <div className="icon-grid">
                <article><span>🧭</span><p>플랫폼 비전</p></article>
                <article><span>🤝</span><p>파트너 협력</p></article>
                <article><span>🛟</span><p>안전 운영</p></article>
                <article><span>📈</span><p>지속 성장</p></article>
                <article><span>🏢</span><p>운영 본부</p></article>
                <article><span>🌊</span><p>권역 확장</p></article>
                <article><span>📡</span><p>디지털 전환</p></article>
                <article><span>👥</span><p>조직·업무</p></article>
              </div>
            </section>
          </>
        )}

        {activeMenu === "플랫폼소개" && (
          <section className="panel intro-panel">
            <div className="intro-visual">
              <div>
                <h2 className="page-title">통영 복합해양레저관광도시 디지털 운영 허브</h2>
                <p className="lead">
                  본 플랫폼은 통영을 대표 시범지로 하여 요트·해양레저 체험의 탐색, 예약, 안전정보, 공공-민간 연계를
                  하나의 서비스 안에서 제공합니다.
                </p>
              </div>
              <div className="intro-stats">
                <article>
                  <strong>{experiences.length}</strong>
                  <span>등록 체험</span>
                </article>
                <article>
                  <strong>{partners.length}</strong>
                  <span>연계 파트너</span>
                </article>
                <article>
                  <strong>{notices.length}</strong>
                  <span>운영 공지</span>
                </article>
              </div>
            </div>
            <div className="intro-grid">
              <article>
                <h3>통합 탐색</h3>
                <p>지도 기반으로 체험 유형/위치/운영상태를 비교해 즉시 선택</p>
              </article>
              <article>
                <h3>예약 연계</h3>
                <p>입점형 예약과 외부 예약 연동을 병행해 참여 장벽 최소화</p>
              </article>
              <article>
                <h3>안전 지표</h3>
                <p>기상·해양 데이터를 활동 기준으로 시각화해 안전 의사결정 지원</p>
              </article>
              <article>
                <h3>산업 연계</h3>
                <p>공공시설, 리조트, 민간업체를 동일 플랫폼에 노출하여 균형 성장 유도</p>
              </article>
            </div>
            <div className="roadmap-grid">
              {roadmap.map((item) => (
                <article key={item.step}>
                  <p className="badge">{item.step}</p>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeMenu === "체험탐색" && (
          <section className="panel">
            <h2>체험 탐색</h2>
            <div className="filters">
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option>전체</option>
                <option>요트</option>
                <option>해양체험</option>
                <option>레저시설</option>
              </select>
              <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)}>
                {zones.map((zone) => (
                  <option key={zone}>{zone}</option>
                ))}
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option>전체</option>
                <option>운영중</option>
                <option>준비중</option>
              </select>
            </div>
            <div className="explore-layout">
              <div className="map-real" ref={mapContainerRef}>
                {!mapReady && <p className="map-fallback">지도를 불러오는 중입니다.</p>}
              </div>
              <div className="experience-list">
                {filteredExperiences.map((item) => (
                  <article
                    key={item.id}
                    className={selectedExperience?.id === item.id ? "card active" : "card"}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <h3>{item.name}</h3>
                    <p>{item.type} · {item.zone} · {item.status}</p>
                    <p className="muted">운영: {item.provider}</p>
                    <p className="price">{item.price ? `${item.price.toLocaleString()}원` : "가격협의"}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeMenu === "예약센터" && (
          <section className="panel split">
            <article>
              <h2>예약 요청</h2>
              <p className="muted">선택 서비스: {selectedExperience?.name || "없음"}</p>
              <form className="form" onSubmit={handleReservationSubmit}>
                <div className="mode-row">
                  <button
                    type="button"
                    className={reservationMode === "입점형" ? "chip active" : "chip"}
                    onClick={() => setReservationMode("입점형")}
                  >
                    입점형
                  </button>
                  <button
                    type="button"
                    className={reservationMode === "외부연동" ? "chip active" : "chip"}
                    onClick={() => setReservationMode("외부연동")}
                  >
                    외부연동
                  </button>
                </div>
                <input
                  placeholder="신청자명"
                  value={reservationForm.name}
                  onChange={(e) => setReservationForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
                <input
                  placeholder="연락처"
                  value={reservationForm.phone}
                  onChange={(e) => setReservationForm((prev) => ({ ...prev, phone: e.target.value }))}
                  required
                />
                <input
                  type="date"
                  value={reservationForm.date}
                  onChange={(e) => setReservationForm((prev) => ({ ...prev, date: e.target.value }))}
                  required
                />
                <input
                  type="number"
                  min="1"
                  max="20"
                  placeholder="인원"
                  value={reservationForm.people}
                  onChange={(e) => setReservationForm((prev) => ({ ...prev, people: e.target.value }))}
                  required
                />
                <div className="action-row">
                  <button type="submit">예약 요청 등록</button>
                  {selectedExperience?.bookingLink && (
                    <a className="link-btn" href={selectedExperience.bookingLink} target="_blank" rel="noreferrer">
                      외부 예약 이동
                    </a>
                  )}
                </div>
              </form>
            </article>

            <article>
              <h2>요청 현황</h2>
              <div className="request-list">
                {requests.length === 0 ? (
                  <p className="muted">접수된 요청이 없습니다.</p>
                ) : (
                  requests.map((request) => (
                    <p key={request.id}>
                      {request.date} · {request.name} · {request.experienceName} · {request.people}명 · {request.status}
                    </p>
                  ))
                )}
              </div>
            </article>
          </section>
        )}

        {activeMenu === "안전정보" && (
          <section className="panel split">
            <article>
              <h2>실시간 해양 안전 지표</h2>
              <div className="weather-grid">
                <div>
                  <p>날씨</p>
                  <strong>{weather.loading ? "불러오는 중" : weather.weatherLabel}</strong>
                </div>
                <div>
                  <p>기온</p>
                  <strong>{weather.loading ? "-" : `${weather.temperature}°C`}</strong>
                </div>
                <div>
                  <p>풍속</p>
                  <strong>{weather.loading ? "-" : `${weather.windSpeed}m/s`}</strong>
                </div>
                <div>
                  <p>파고</p>
                  <strong>{weather.loading ? "-" : `${weather.waveHeight ?? "-"}m`}</strong>
                </div>
              </div>
              <p className={`safety ${safety.color}`}>현재 안전등급: {safety.level}</p>
              <p className="muted">데이터 소스: {weather.source === "open-meteo" ? "Open-Meteo API" : "기본 데이터"}</p>
            </article>
            <article>
              <h2>운영 가이드</h2>
              <ul>
                <li>풍속 8m/s 이상: 초급자 프로그램 주의 안내</li>
                <li>파고 0.8m 이상: 장비 점검 및 출항 전 재확인</li>
                <li>주의 단계: 고속 활동 제한, 현장 운영자 승인 필수</li>
              </ul>
            </article>
          </section>
        )}

        {activeMenu === "파트너허브" && (
          <section className="panel split">
            <article>
              <h2>공공-민간 파트너 현황</h2>
              <div className="partner-list">
                {partners.map((partner) => (
                  <article key={partner.id} className="card">
                    <p className="badge">{partner.role}</p>
                    <h3>{partner.name}</h3>
                    <p>{partner.zone}</p>
                    <p className="muted">{partner.value}</p>
                  </article>
                ))}
              </div>
            </article>
            <article>
              <h2>입점 신청</h2>
              <form className="form" onSubmit={handleProviderSubmit}>
                <input
                  placeholder="업체명"
                  value={providerForm.name}
                  onChange={(e) => setProviderForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
                <select
                  value={providerForm.zone}
                  onChange={(e) => setProviderForm((prev) => ({ ...prev, zone: e.target.value }))}
                >
                  <option>도남동</option>
                  <option>한산권역</option>
                  <option>중심항</option>
                  <option>미륵권역</option>
                </select>
                <input
                  placeholder="연락처"
                  value={providerForm.contact}
                  onChange={(e) => setProviderForm((prev) => ({ ...prev, contact: e.target.value }))}
                  required
                />
                <input
                  placeholder="외부 예약 URL (선택)"
                  value={providerForm.bookingLink}
                  onChange={(e) => setProviderForm((prev) => ({ ...prev, bookingLink: e.target.value }))}
                />
                <button type="submit">입점 신청 등록</button>
              </form>
            </article>
          </section>
        )}

        {activeMenu === "알림마당" && (
          <section className="panel split">
            <article>
              <h2>공지/안내</h2>
              <div className="notice-list">
                {notices.map((notice) => (
                  <article key={notice.id} className="card">
                    <p className="badge">{notice.category}</p>
                    <h3>{notice.title}</h3>
                    <p className="muted">{notice.date}</p>
                  </article>
                ))}
              </div>
            </article>
            <article>
              <h2>공지 등록</h2>
              <form className="form" onSubmit={handleNoticeSubmit}>
                <select
                  value={noticeForm.category}
                  onChange={(e) => setNoticeForm((prev) => ({ ...prev, category: e.target.value }))}
                >
                  <option>공지</option>
                  <option>안전</option>
                  <option>입점</option>
                </select>
                <input
                  placeholder="공지 제목"
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm((prev) => ({ ...prev, title: e.target.value }))}
                  required
                />
                <button type="submit">공지 추가</button>
              </form>
            </article>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-links">
            <a href="#">이용약관</a>
            <a href="#">저작권 정책</a>
            <a href="#">개인정보처리방침</a>
            <a href="#">사이트맵</a>
            <a href="#">관련사이트</a>
          </div>
          <p>
            BLUE PORT TONGYEONG | 대표자: 유에스티21 | 전화: 032-889-8865 | 주소: 인천광역시 연수구 갯벌로 129
          </p>
          <p>플랫폼 주소: https://blueport-tongyeong.kr</p>
        </div>
      </footer>
    </>
  );
}



