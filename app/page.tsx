"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Corner = 0 | 1 | 2 | 3;

const passLabels = ["改天吧", "先欠着", "再看看", "按钮怎么跑了", "行行行，别跑了"];
const foods = [
  { name: "火锅", icon: "🍲" },
  { name: "烤肉", icon: "🥩" },
  { name: "日料", icon: "🍣" },
  { name: "粤菜", icon: "🥢" },
  { name: "西餐", icon: "🍝" },
  { name: "泰国菜", icon: "🥭" },
  { name: "川菜", icon: "🌶️" },
  { name: "湘菜", icon: "🔥" },
  { name: "韩餐", icon: "🍚" },
  { name: "云南菜", icon: "🌿" },
  { name: "烧鸟", icon: "🍢" },
  { name: "披萨", icon: "🍕" },
];

const movies = [
  { name: "欢迎来龙餐馆", genre: "剧情 · 喜剧", mark: "龙", tone: "jade" },
  { name: "奥德赛", genre: "动作 · 历史 · 奇幻", mark: "OD", tone: "navy" },
  { name: "年会不能停2！", genre: "喜剧", mark: "年2", tone: "orange" },
  { name: "蜘蛛侠：崭新之日", genre: "动作 · 科幻 · 奇幻", mark: "SP", tone: "red" },
  { name: "群星闪耀时", genre: "剧情", mark: "群星", tone: "gold" },
  { name: "小黄人与大怪兽", genre: "喜剧 · 动画", mark: "MIN", tone: "yellow" },
  { name: "后室", genre: "科幻 · 恐怖", mark: "BR", tone: "dark" },
];

const chapterIcons = ["💌", "✨", "📅", "🍽️", "🎬", "🚗"];
const chapterNames = ["收到邀请", "答应啦", "约时间", "挑好吃的", "看场电影", "准备出发"];

function localISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function todayAndTomorrow() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  return { today: localISO(today), tomorrow: localISO(tomorrow) };
}

function prettyDate(value: string) {
  if (!value) return "待定";
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return `${month}月${day}日 · ${weekdays[date.getDay()]}`;
}

export default function Home() {
  const defaults = useMemo(() => todayAndTomorrow(), []);
  const [step, setStep] = useState(1);
  const [date, setDate] = useState(defaults.tomorrow);
  const [time, setTime] = useState("18:00");
  const [menus, setMenus] = useState<string[]>([]);
  const [movie, setMovie] = useState("");
  const [foodMode, setFoodMode] = useState<"pick" | "roulette">("pick");
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [scheduleDelegated, setScheduleDelegated] = useState(false);
  const [passCount, setPassCount] = useState(0);
  const [corner, setCorner] = useState<Corner>(0);
  const [activated, setActivated] = useState(false);
  const [saving, setSaving] = useState(false);
  const arenaRef = useRef<HTMLDivElement>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);
  const passRef = useRef<HTMLButtonElement>(null);
  const menuLabel = menus.includes("交给邀请人") ? "你来定" : menus.join("、");
  const movieLabel = movie === "交给邀请人" ? "你来定" : movie;
  const resultText = `林芝同学的出发计划\n日期：${scheduleDelegated ? "你来定" : prettyDate(date)}\n时间：${scheduleDelegated ? "你来定" : time}\n吃饭：${menuLabel}\n电影：${movieLabel}`;

  const spinFoodWheel = () => {
    if (spinning) return;
    const index = Math.floor(Math.random() * foods.length);
    const segment = 360 / foods.length;
    const currentAngle = ((wheelRotation % 360) + 360) % 360;
    const desiredAngle = (360 - (index * segment + segment / 2)) % 360;
    const correction = (desiredAngle - currentAngle + 360) % 360;
    const target = 360 * 5 + correction;
    setSpinning(true);
    setWheelRotation((current) => current + target);
    window.setTimeout(() => {
      setMenus([foods[index].name]);
      setSpinning(false);
    }, 2600);
  };

  const cornerPosition = useCallback((nextCorner: Corner) => {
    const arena = arenaRef.current;
    const button = passRef.current;
    if (!arena || !button) return null;
    const padding = 10;
    const maxLeft = Math.max(padding, arena.clientWidth - button.offsetWidth - padding);
    const maxTop = Math.max(padding, arena.clientHeight - button.offsetHeight - padding);
    return [
      { left: padding, top: padding },
      { left: maxLeft, top: padding },
      { left: maxLeft, top: maxTop },
      { left: padding, top: maxTop },
    ][nextCorner];
  }, []);

  const placePassButton = useCallback((nextCorner: Corner) => {
    const position = cornerPosition(nextCorner);
    const button = passRef.current;
    if (!position || !button) return;
    button.style.left = `${position.left}px`;
    button.style.top = `${position.top}px`;
  }, [cornerPosition]);

  const handlePass = () => {
    const arena = arenaRef.current;
    const accept = acceptRef.current;
    const pass = passRef.current;
    if (!arena || !accept || !pass) return;
    const nextCorner = activated ? (((corner + 2) % 4) as Corner) : 0;

    if (!activated) {
      const arenaRect = arena.getBoundingClientRect();
      const acceptRect = accept.getBoundingClientRect();
      const passRect = pass.getBoundingClientRect();
      [accept, pass].forEach((button) => {
        button.style.position = "absolute";
        button.style.margin = "0";
      });
      accept.style.left = `${acceptRect.left - arenaRect.left}px`;
      accept.style.top = `${acceptRect.top - arenaRect.top}px`;
      accept.style.width = `${acceptRect.width}px`;
      accept.style.height = `${acceptRect.height}px`;
      pass.style.left = `${passRect.left - arenaRect.left}px`;
      pass.style.top = `${passRect.top - arenaRect.top}px`;
      pass.style.width = `${passRect.width}px`;
      pass.style.height = `${passRect.height}px`;
      accept.style.transform = "none";
      pass.style.transform = "none";
      void arena.offsetWidth;
      accept.classList.add("is-moving", "is-centered");
      pass.classList.add("is-moving", "is-cornered");
      accept.style.left = "50%";
      accept.style.top = "50%";
      accept.style.transform = "translate(-50%, -50%)";
      setActivated(true);
    }

    setCorner(nextCorner);
    setPassCount((value) => value + 1);
    requestAnimationFrame(() => placePassButton(nextCorner));
  };

  useEffect(() => {
    if (!activated) return;
    const onResize = () => placePassButton(corner);
    window.addEventListener("resize", onResize);
    onResize();
    return () => window.removeEventListener("resize", onResize);
  }, [activated, corner, placePassButton]);

  useEffect(() => {
    document.querySelector(".phone-card")?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const shareResult = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "林芝同学的出发计划", text: resultText });
      } else {
        await navigator.clipboard.writeText(resultText);
        window.alert("安排已复制，发给邀请人就好啦");
      }
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") console.error(error);
    }
  };

  const makePoster = async () => {
    setSaving(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1440;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#fff1f5";
      ctx.fillRect(0, 0, 1080, 1440);
      ctx.fillStyle = "#9f315c";
      ctx.fillRect(0, 0, 1080, 360);
      ctx.fillStyle = "#f2a65a";
      ctx.beginPath();
      ctx.arc(875, 155, 105, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = '800 34px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText("WEEKEND QUEST · 2.0", 90, 105);
      ctx.font = '700 72px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText("林芝同学的出发卡", 90, 225);
      ctx.font = '400 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillStyle = "#ffe8f0";
      ctx.fillText("贴纸已经集齐，准备出发。", 90, 292);

      const items = [
        ["DATE", scheduleDelegated ? "你来定" : prettyDate(date)],
        ["TIME", scheduleDelegated ? "你来定" : time],
        ["DINNER", menuLabel],
        ["MOVIE", movie === "交给邀请人" ? "你来定" : movie],
      ];
      items.forEach(([label, value], index) => {
        const y = 485 + index * 175;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(80, y - 72, 920, 128, 24);
        ctx.fill();
        ctx.fillStyle = "#6f7b76";
        ctx.font = '800 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.textAlign = "left";
        ctx.fillText(label, 125, y - 16);
        ctx.fillStyle = "#422630";
        ctx.font = '700 36px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.textAlign = "right";
        ctx.fillText(value, 950, y + 8);
      });

      ctx.fillStyle = "#9f315c";
      ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("在接你的路上", 540, 1290);
      ctx.fillStyle = "#77827e";
      ctx.font = '400 24px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText("时间、美食、电影都可以再商量", 540, 1340);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) return;
      const file = new File([blob], "linzhi-weekend-quest.png", { type: "image/png" });
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
      if (navigator.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await navigator.share({ files: [file], title: "林芝同学的周末小冒险", text: resultText });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "linzhi-weekend-quest.png";
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="app-shell story-shell">
      <div className="ambient-orb orb-one" aria-hidden="true" />
      <div className="ambient-orb orb-two" aria-hidden="true" />
      <section className="phone-card story-card" aria-live="polite">
        <header className="topbar story-topbar">
          <div className="chapter-copy"><span>{String(step).padStart(2, "0")} / 06</span><strong>{chapterNames[step - 1]}</strong></div>
          <div className="story-progress" aria-label={`第 ${step} 步，共 6 步`}>
            {chapterIcons.map((icon, index) => <span key={icon} className={index + 1 < step ? "done" : index + 1 === step ? "current" : ""}>{index + 1 < step ? "✓" : icon}</span>)}
          </div>
        </header>

        {step === 1 && (
          <div className="screen story-screen invite-screen-v2">
            <div className="intro-copy">
              <p className="story-kicker">A TINY WEEKEND QUEST</p>
              <h1>Hello，林芝同学<br /><em>一起出去玩不？</em></h1>
              <p className="subtitle">不赶行程，先把快乐这件事约上。</p>
            </div>
            <figure className="scene-card hero-scene">
              <img src="/linzhi-cute-final.webp" alt="林芝同学的可爱人物插画" />
              <figcaption><span>今日任务</span><strong>把周末过得好玩一点</strong></figcaption>
              <i className="spark spark-one">✦</i><i className="spark spark-two">♡</i>
            </figure>
            <div className={`button-arena quest-arena ${activated ? "activated" : ""}`} ref={arenaRef}>
              <div className="initial-buttons">
                <button ref={acceptRef} className="yes-button" onClick={() => setStep(2)}>好呀，出发 <span>→</span></button>
                <button ref={passRef} className="no-button" onClick={handlePass}>{passLabels[passCount % passLabels.length]}</button>
              </div>
            </div>
            <p className="tiny-note">“改天吧”有一点自己的想法</p>
          </div>
        )}

        {step === 2 && (
          <div className="screen story-screen deal-screen">
            <div className="confetti" aria-hidden="true"><i>✦</i><i>●</i><i>♡</i><i>✦</i><i>●</i></div>
            <div className="sticker-award"><span>🎟️</span><small>NEW STICKER</small><strong>周末通行证</strong></div>
            <p className="story-kicker">QUEST ACCEPTED</p>
            <h1>好，第一枚贴纸到手</h1>
            <p className="subtitle">接下来只需要做三个小决定，<br />选择困难也完全没关系。</p>
            <div className="mini-roadmap"><span>📅 时间</span><b>→</b><span>🍽️ 吃饭</span><b>→</b><span>🎬 电影</span></div>
            <button className="primary-button" onClick={() => setStep(3)}>开始第一关 <span>→</span></button>
          </div>
        )}

        {step === 3 && (
          <div className="screen story-screen form-screen chapter-screen">
            <figure className="scene-banner calendar-banner"><img src="/scene-calendar.webp" alt="林芝同学抱着日历的插画" /><figcaption>第一关 · 给快乐留个空</figcaption></figure>
            <h1>挑一个不赶时间的晚上</h1>
            <p className="subtitle">选好之后，会盖上一枚日期章。</p>
            <div className="field-stack v2-fields">
              <label><span>日期 DATE</span><input type="date" min={defaults.today} value={date} onChange={(event) => { setDate(event.target.value); setScheduleDelegated(false); }} /></label>
              <label><span>时间 TIME</span><input type="time" value={time} onChange={(event) => { setTime(event.target.value); setScheduleDelegated(false); }} /></label>
            </div>
            <div className="stamp-preview"><span>✓</span><strong>{prettyDate(date)}</strong><small>{time} 集合</small></div>
            <button className="primary-button compact" disabled={!date || !time} onClick={() => setStep(4)}>盖章，下一关 <span>→</span></button>
            <button className="delegate-button" onClick={() => { setScheduleDelegated(true); setStep(4); }}><span>↩</span><strong>我选择困难症，你来选吧</strong><small>把时间交给邀请人</small></button>
          </div>
        )}

        {step === 4 && (
          <div className="screen story-screen choice-screen chapter-screen">
            <figure className="scene-banner food-banner"><img src="/scene-food.webp" alt="林芝同学转动餐食转盘的插画" /><figcaption>第二关 · 今晚吃点好的</figcaption></figure>
            <h1>认真选，还是交给手气？</h1>
            <div className="food-mode-tabs" role="tablist" aria-label="餐食选择方式">
              <button className={foodMode === "pick" ? "active" : ""} onClick={() => setFoodMode("pick")}>多选清单</button>
              <button className={foodMode === "roulette" ? "active" : ""} onClick={() => { setFoodMode("roulette"); setMenus([]); }}>幸运转盘</button>
            </div>
            {foodMode === "pick" ? (
              <div className="food-grid">
                {foods.map((food) => (
                  <button key={food.name} className={menus.includes(food.name) ? "selected" : ""} onClick={() => setMenus((current) => {
                    const chosen = current.filter((item) => item !== "交给邀请人");
                    return chosen.includes(food.name) ? chosen.filter((item) => item !== food.name) : [...chosen, food.name];
                  })} aria-pressed={menus.includes(food.name)}>
                    <span className="food-icon">{food.icon}</span><strong>{food.name}</strong><i>✓</i>
                  </button>
                ))}
              </div>
            ) : (
              <div className="roulette-panel">
                <div className="wheel-pointer" aria-hidden="true" />
                <div className="wheel-stage">
                  <div className="roulette-wheel" style={{ transform: `rotate(${wheelRotation}deg)` }} aria-label="餐食转盘">
                    {foods.map((food, index) => {
                      const angle = index * (360 / foods.length) + 15;
                      return <span key={food.name} style={{ transform: `rotate(${angle}deg) translateY(-91px) rotate(${-angle}deg)` }}>{food.icon}</span>;
                    })}
                  </div>
                  <b className="wheel-center">开饭</b>
                </div>
                <button className="spin-button" onClick={spinFoodWheel} disabled={spinning}>{spinning ? "命运正在挑…" : "让手气决定"}</button>
                <p>{menus.length && !menus.includes("交给邀请人") ? <>转到：<strong>{menus[0]}</strong> 🎉</> : "按一下，看今晚和谁有缘"}</p>
              </div>
            )}
            <button className={`delegate-button compact-delegate ${menus.includes("交给邀请人") ? "selected" : ""}`} onClick={() => setMenus(["交给邀请人"])}><span>↩</span><strong>我选择困难症，你来选吧</strong><small>邀请人接管菜单</small></button>
            <button className="primary-button compact" disabled={menus.length === 0} onClick={() => setStep(5)}>收下美食贴纸 <span>→</span></button>
          </div>
        )}

        {step === 5 && (
          <div className="screen story-screen movie-screen chapter-screen">
            <figure className="scene-banner movie-banner"><img src="/scene-movie.webp" alt="林芝同学拿着电影票的插画" /><figcaption>第三关 · 给夜晚加个片尾</figcaption></figure>
            <h1>电影彩蛋，要不要加？</h1>
            <p className="subtitle">先选心情，具体场次当天再确认。</p>
            <div className="movie-list">
              {movies.map((item) => (
                <button key={item.name} className={movie === item.name ? "selected" : ""} onClick={() => setMovie(item.name)} aria-pressed={movie === item.name}>
                  <span className={`poster ${item.tone}`}>{item.mark}</span>
                  <span className="movie-copy"><strong>{item.name}</strong><small>{item.genre}</small></span>
                  <i>{movie === item.name ? "✓" : "+"}</i>
                </button>
              ))}
            </div>
            <button className={`delegate-button compact-delegate ${movie === "交给邀请人" ? "selected" : ""}`} onClick={() => setMovie("交给邀请人")}><span>↩</span><strong>我选择困难症，你来选吧</strong><small>把片单交给邀请人</small></button>
            <button className="primary-button compact" disabled={!movie} onClick={() => setStep(6)}>集齐最后一枚贴纸 <span>→</span></button>
          </div>
        )}

        {step === 6 && (
          <div className="screen story-screen final-screen-v2">
            <figure className="final-scene"><img src="/scene-ride.webp" alt="林芝同学坐车出发的插画" /><figcaption><span>QUEST COMPLETE</span><strong>在接你的路上</strong></figcaption></figure>
            <div className="sticker-shelf" aria-label="已收集贴纸"><span>🎟️</span><span>📅</span><span>🍽️</span><span>🎬</span><span>🚗</span></div>
            <p className="subtitle">你准备好就行，剩下的交给我。</p>
            <div className="summary-card summary-v2">
              <div><span>DATE</span><strong>{scheduleDelegated ? "你来定" : prettyDate(date)}</strong></div>
              <div><span>TIME</span><strong>{scheduleDelegated ? "你来定" : time}</strong></div>
              <div><span>DINNER</span><strong>{menuLabel}</strong></div>
              <div><span>MOVIE</span><strong>{movieLabel}</strong></div>
            </div>
            <button className="save-button" onClick={makePoster} disabled={saving}>{saving ? "正在准备…" : "生成出发卡"} <span>↗</span></button>
            <button className="secondary-share" onClick={shareResult}>把选择告诉邀请人 <span>💌</span></button>
            <p className="tiny-note">可系统分享，也可以保存 1080 × 1440 PNG</p>
          </div>
        )}
      </section>
    </main>
  );
}
