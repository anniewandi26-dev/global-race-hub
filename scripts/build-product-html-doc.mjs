/**
 * Builds a single self-contained HTML product doc with embedded media (base64).
 * Output: Desktop/Global-Race-Hub-完整文档.html
 */
import fs from "fs";
import path from "path";

const ROOT = path.resolve(".");
const PUBLIC = path.join(ROOT, "public");
const OUT = path.join(
  process.env.USERPROFILE || process.env.HOME || ".",
  "Desktop",
  "Global-Race-Hub-完整文档.html",
);

function mimeOf(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".gif") return "image/gif";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".mp4") return "video/mp4";
  if (ext === ".webm") return "video/webm";
  return "application/octet-stream";
}

function dataUri(relFromPublic) {
  const full = path.join(PUBLIC, relFromPublic);
  if (!fs.existsSync(full)) {
    console.warn("MISSING", relFromPublic);
    return "";
  }
  const buf = fs.readFileSync(full);
  const b64 = buf.toString("base64");
  console.log(
    `+ ${relFromPublic} (${(buf.length / 1024).toFixed(0)} KB)`,
  );
  return `data:${mimeOf(full)};base64,${b64}`;
}

/** Curated gallery — animations + key stills (keeps single HTML sendable). */
const MEDIA = {
  splash: "racing/cover-splash.gif",
  safariGate: "racing/safari-gate-bg.gif",
  action1: "racing/action-1.jpg",
  action2: "racing/action-2.jpg",
  usa: "racing/usa.jpg",
  dubai: "racing/dubai.jpg",
  france: "racing/france.jpg",
  singapore: "racing/singapore.jpg",
  macau: "racing/macau.jpg",
  lmUsa: "landmarks/usa.jpg",
  lmDubai: "landmarks/dubai.jpg",
  lmFrance: "landmarks/france.jpg",
  lmSingapore: "landmarks/singapore.jpg",
  lmMacau: "landmarks/macau.jpg",
  ad01: "racing/ads/ad-01.jpg",
  ad03: "racing/ads/ad-03.jpg",
  ad04: "racing/ads/ad-04.jpg",
  jockey1: "jockeys/f-prat.jpg",
  jockey2: "jockeys/w-buick.jpg",
  jockey3: "jockeys/z-purton.jpg",
  jockey4: "jockeys/j-mcdonald.jpg",
  trainer1: "trainers/chad-brown.jpg",
  trainer2: "trainers/aidan-obrien.jpg",
  trainer3: "trainers/charlie-appleby.jpg",
};

const uri = {};
for (const [k, rel] of Object.entries(MEDIA)) {
  uri[k] = dataUri(rel);
}

const LIVE = "https://affected-near-installed-architecture.trycloudflare.com";
const GITHUB = "https://github.com/anniewandi26-dev/global-race-hub";
const TODAY = new Date().toISOString().slice(0, 10);

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="dark" />
<title>Global Race Hub — 完整产品文档（含图片与动画）</title>
<style>
:root{
  --turf:#9dceb4;--turf-mid:#1b6b4c;--turf-deep:#07110d;--gold:#c9a85e;--gold-light:#e2c878;
  --canvas:#0b1210;--panel:#15201b;--ink:#e8efe9;--muted:#8fa89c;--line:#2a3d34;--cyan:#7ef0c0;
  --font:"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
  --display:Georgia,"Times New Roman","Songti SC",serif;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{
  margin:0;font-family:var(--font);color:var(--ink);line-height:1.55;
  background:radial-gradient(ellipse 80% 45% at 50% -8%,rgba(27,107,76,.35),transparent 55%),
    linear-gradient(180deg,#0e1814 0%,var(--canvas) 40%,#050807 100%);
}
a{color:var(--gold-light);text-decoration:none}
a:hover{text-decoration:underline}
.wrap{max-width:980px;margin:0 auto;padding:24px 16px 72px}
.hero{
  border:1px solid color-mix(in srgb,var(--gold) 35%,var(--line));border-radius:20px;padding:0;overflow:hidden;
  background:#0a100e;box-shadow:0 18px 50px rgba(0,0,0,.45);margin-bottom:18px
}
.hero-media{position:relative;min-height:220px;max-height:360px;overflow:hidden;background:#000}
.hero-media img{width:100%;height:100%;max-height:360px;object-fit:cover;display:block}
.hero-overlay{
  position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;
  padding:22px;background:linear-gradient(to top,rgba(5,8,7,.92),rgba(5,8,7,.25) 55%,transparent)
}
.eyebrow{font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--gold-light);margin:0 0 8px;font-weight:700}
h1{font-family:var(--display);font-size:clamp(1.7rem,4vw,2.4rem);margin:0 0 8px;color:#fff}
.tagline{margin:0 0 14px;color:#c9d7ce;max-width:40rem;font-size:14px}
.cta-row{display:flex;flex-wrap:wrap;gap:8px}
.btn{
  display:inline-flex;align-items:center;justify-content:center;padding:11px 16px;border-radius:999px;
  font-weight:800;font-size:13px;border:1px solid transparent;text-decoration:none!important
}
.btn-primary{color:#1a120a;background:linear-gradient(90deg,#9a7a35,#c6a75e 45%,#e2c878)}
.btn-cyan{color:#e8fbff;border-color:rgba(140,230,255,.55);background:linear-gradient(90deg,rgba(40,160,220,.35),rgba(80,220,200,.4),rgba(120,230,255,.38))}
.btn-ghost{color:var(--ink);border-color:var(--line);background:rgba(0,0,0,.35)}
nav.toc{
  position:sticky;top:0;z-index:8;display:flex;flex-wrap:wrap;gap:6px;padding:10px 0;margin-bottom:14px;
  background:color-mix(in srgb,var(--canvas) 90%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  border-bottom:1px solid var(--line)
}
nav.toc a{
  font-size:11px;font-weight:700;color:var(--turf);padding:5px 9px;border-radius:999px;
  border:1px solid var(--line);background:var(--panel);text-decoration:none!important
}
.card{
  border:1px solid var(--line);border-radius:14px;background:color-mix(in srgb,var(--panel) 92%,black);
  padding:18px 16px;margin-bottom:14px;box-shadow:0 10px 28px rgba(0,0,0,.25)
}
.card h2{
  font-family:var(--display);margin:0 0 12px;font-size:1.3rem;color:var(--gold-light);
  border-bottom:1px solid var(--line);padding-bottom:8px
}
h3{margin:14px 0 8px;font-size:1.02rem;color:var(--turf)}
ul,ol{margin:8px 0 0;padding-left:1.15rem}
li{margin:5px 0}
.grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.tile{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:rgba(0,0,0,.28)}
.tile img,.tile video{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#000}
.tile .cap{padding:8px 10px;font-size:12px;color:var(--muted)}
.tile .cap strong{display:block;color:var(--gold-light);margin-bottom:2px;font-size:13px}
.phone{
  width:min(100%,320px);margin:0 auto;border-radius:28px;overflow:hidden;border:2px solid rgba(201,168,94,.35);
  box-shadow:0 20px 50px rgba(0,0,0,.5);background:#000;position:relative
}
.phone img{width:100%;display:block;aspect-ratio:9/16;object-fit:cover}
.phone .glass{
  position:absolute;left:12px;right:12px;bottom:18%;padding:14px;border-radius:16px;
  background:rgba(6,16,36,.42);border:1px solid rgba(120,220,255,.45);
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);text-align:center
}
.phone .glass .s{color:var(--cyan);font-family:var(--display);font-size:1.25rem;margin:0}
.phone .glass .b{color:rgba(200,240,255,.75);font-size:9px;letter-spacing:.16em;text-transform:uppercase;margin:4px 0 10px}
.phone .glass .cta{
  display:block;padding:10px;border-radius:999px;font-size:12px;font-weight:800;color:#e8fbff;
  border:1px solid rgba(140,230,255,.55);
  background:linear-gradient(90deg,rgba(40,160,220,.35),rgba(80,220,200,.4),rgba(120,230,255,.38))
}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{border:1px solid var(--line);padding:8px;text-align:left;vertical-align:top}
th{background:rgba(0,0,0,.35);color:var(--gold-light)}
.ok{color:var(--cyan);font-weight:700}
code{font-family:ui-monospace,Consolas,monospace;font-size:.88em;background:rgba(0,0,0,.35);padding:2px 5px;border-radius:5px;border:1px solid var(--line);word-break:break-all}
.note{border-left:3px solid var(--gold);padding:10px 12px;margin:12px 0 0;background:rgba(201,168,94,.08);color:var(--muted);font-size:13px}
.flow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
.chip{padding:6px 10px;border-radius:999px;border:1px solid var(--line);background:rgba(0,0,0,.3);font-size:12px;font-weight:700}
.chip i{color:var(--gold-light);font-style:normal;margin:0 4px}
footer{margin-top:22px;color:var(--muted);font-size:12px;text-align:center}
@media print{
  body{background:#fff;color:#111}
  nav.toc{display:none}
  .hero-media img{max-height:220px}
}
</style>
</head>
<body>
<div class="wrap">

<header class="hero">
  <div class="hero-media">
    <img src="${uri.splash}" alt="闪屏动画封面" />
    <div class="hero-overlay">
      <p class="eyebrow">Global Race Hub · Self-contained Doc</p>
      <h1>完整产品文档（含照片与动画）</h1>
      <p class="tagline">单文件 HTML · 图片/GIF 已内嵌 · 可双击打开 · 可直接发给他人（无需 ZIP、无需联网看图）</p>
      <div class="cta-row">
        <a class="btn btn-primary" href="${LIVE}" target="_blank" rel="noopener">打开线上网页</a>
        <a class="btn btn-cyan" href="${LIVE}" target="_blank" rel="noopener">Safari 打开网站</a>
        <a class="btn btn-ghost" href="${GITHUB}" target="_blank" rel="noopener">GitHub 源码</a>
        <a class="btn btn-ghost" href="#gallery">跳到图库</a>
      </div>
    </div>
  </div>
</header>

<nav class="toc" aria-label="目录">
  <a href="#overview">概览</a>
  <a href="#links">链接</a>
  <a href="#safari">Safari</a>
  <a href="#splash">闪屏动画</a>
  <a href="#promo">$100 优惠</a>
  <a href="#gallery">图库/影片</a>
  <a href="#features">功能</a>
  <a href="#flows">路径</a>
  <a href="#i18n">语言</a>
  <a href="#tech">技术</a>
  <a href="#build">上线打包</a>
  <a href="#checklist">验收</a>
</nav>

<section class="card" id="overview">
  <h2>1. 产品概览</h2>
  <div class="grid">
    <div class="tile"><div class="cap"><strong>品牌</strong>Global Race Hub</div></div>
    <div class="tile"><div class="cap"><strong>形态</strong>iPhone 17 Pro Max 画布 · Safari 优先</div></div>
    <div class="tile"><div class="cap"><strong>业务</strong>赛卡 · 虚拟投注 · 充值 U · 客服 · 注册送 $100</div></div>
    <div class="tile"><div class="cap"><strong>地区</strong>USA / Dubai / France / Singapore / Macau</div></div>
  </div>
  <p class="note">虚拟演示：注册赠送 <strong style="color:var(--gold-light)">100 U（$100）</strong>。本文档内嵌真实站内 GIF/JPG，转发后离线也能看图与动画。</p>
</section>

<section class="card" id="links">
  <h2>2. 一键链接</h2>
  <table>
    <tr><th>用途</th><th>链接</th></tr>
    <tr><td>线上公网页</td><td><a href="${LIVE}" target="_blank" rel="noopener">${LIVE}</a></td></tr>
    <tr><td>GitHub（代码，不是网页）</td><td><a href="${GITHUB}" target="_blank" rel="noopener">${GITHUB}</a></td></tr>
    <tr><td>本机</td><td><a href="http://localhost:3000" target="_blank" rel="noopener">http://localhost:3000</a></td></tr>
  </table>
</section>

<section class="card" id="safari">
  <h2>3. Safari 门禁（动画预览）</h2>
  <p>非 Safari 打开时显示不可关闭门禁；动画背景 + 半透明按钮；文案跟 IP 语言。</p>
  <div class="phone" style="margin-top:12px">
    <img src="${uri.safariGate}" alt="Safari 门禁动画背景" />
    <div class="glass">
      <p class="s">Safari</p>
      <p class="b">GLOBAL RACE HUB</p>
      <span class="cta">Open in Safari / 使用 Safari 打开</span>
    </div>
  </div>
  <ul>
    <li>已在 Safari → 不显示门禁</li>
    <li>iPhone/iPad 非 Safari → 尝试 <code>x-safari-https://</code> 拉起 Safari</li>
    <li>桌面非 Safari → 只显示门禁，不跳坏链</li>
  </ul>
</section>

<section class="card" id="splash">
  <h2>4. 进入闪屏（动画）</h2>
  <div class="grid" style="grid-template-columns:1fr">
    <div class="tile">
      <img src="${uri.splash}" alt="进入闪屏 GIF" style="aspect-ratio:16/10" />
      <div class="cap"><strong>闪屏封面动画</strong>点击进入 → 约 10 秒进度 0–100% → 进首页；新访客会清零演示余额</div>
    </div>
  </div>
</section>

<section class="card" id="promo">
  <h2>5. 注册送 $100</h2>
  <ol>
    <li>仅在<strong>首页</strong>生效（离开首页组件卸载）</li>
    <li>闪屏结束后才开始计 <strong>10 秒</strong></li>
    <li>弹出领取框 → 跳转 <code>/register</code> → 到账 <strong>100 U</strong></li>
  </ol>
  <div class="flow">
    <span class="chip">闪屏结束</span><span class="chip"><i>→</i>首页</span><span class="chip"><i>→</i>等 10 秒</span><span class="chip"><i>→</i>$100 弹窗</span><span class="chip"><i>→</i>注册</span>
  </div>
</section>

<section class="card" id="gallery">
  <h2>6. 图库与影片素材（已内嵌）</h2>
  <p style="color:var(--muted);font-size:13px;margin:0 0 10px">以下均为站内真实资源，Base64 写进本 HTML，发给别人也能看。</p>

  <h3>6.1 动画 / 影片感素材（GIF）</h3>
  <div class="grid">
    <div class="tile">
      <img src="${uri.splash}" alt="闪屏 GIF" />
      <div class="cap"><strong>闪屏 GIF</strong>cover-splash.gif</div>
    </div>
    <div class="tile">
      <img src="${uri.safariGate}" alt="Safari 门禁 GIF" />
      <div class="cap"><strong>Safari 门禁 GIF</strong>safari-gate-bg.gif</div>
    </div>
  </div>

  <h3>6.2 赛道与主视觉</h3>
  <div class="grid">
    <div class="tile"><img src="${uri.action1}" alt="action-1" /><div class="cap"><strong>Action 1</strong>冲刺主视觉</div></div>
    <div class="tile"><img src="${uri.action2}" alt="action-2" /><div class="cap"><strong>Action 2</strong>终点冲线</div></div>
    <div class="tile"><img src="${uri.usa}" alt="usa" /><div class="cap"><strong>USA</strong></div></div>
    <div class="tile"><img src="${uri.dubai}" alt="dubai" /><div class="cap"><strong>Dubai</strong></div></div>
    <div class="tile"><img src="${uri.france}" alt="france" /><div class="cap"><strong>France</strong></div></div>
    <div class="tile"><img src="${uri.singapore}" alt="singapore" /><div class="cap"><strong>Singapore</strong></div></div>
    <div class="tile"><img src="${uri.macau}" alt="macau" /><div class="cap"><strong>Macau</strong></div></div>
  </div>

  <h3>6.3 地标 / 轮播素材</h3>
  <div class="grid">
    <div class="tile"><img src="${uri.lmUsa}" alt="lm usa" /><div class="cap"><strong>Landmark USA</strong></div></div>
    <div class="tile"><img src="${uri.lmDubai}" alt="lm dubai" /><div class="cap"><strong>Landmark Dubai</strong></div></div>
    <div class="tile"><img src="${uri.lmFrance}" alt="lm france" /><div class="cap"><strong>Landmark France</strong></div></div>
    <div class="tile"><img src="${uri.lmSingapore}" alt="lm singapore" /><div class="cap"><strong>Landmark Singapore</strong></div></div>
    <div class="tile"><img src="${uri.lmMacau}" alt="lm macau" /><div class="cap"><strong>Landmark Macau</strong></div></div>
    <div class="tile"><img src="${uri.ad01}" alt="ad01" /><div class="cap"><strong>广告帧</strong>ad-01</div></div>
    <div class="tile"><img src="${uri.ad03}" alt="ad03" /><div class="cap"><strong>广告帧</strong>ad-03</div></div>
    <div class="tile"><img src="${uri.ad04}" alt="ad04" /><div class="cap"><strong>广告帧</strong>ad-04</div></div>
  </div>

  <h3>6.4 骑师 / 训练师样例</h3>
  <div class="grid">
    <div class="tile"><img src="${uri.jockey1}" alt="jockey" /><div class="cap"><strong>Jockey</strong>F. Prat</div></div>
    <div class="tile"><img src="${uri.jockey2}" alt="jockey" /><div class="cap"><strong>Jockey</strong>W. Buick</div></div>
    <div class="tile"><img src="${uri.jockey3}" alt="jockey" /><div class="cap"><strong>Jockey</strong>Z. Purton</div></div>
    <div class="tile"><img src="${uri.jockey4}" alt="jockey" /><div class="cap"><strong>Jockey</strong>J. McDonald</div></div>
    <div class="tile"><img src="${uri.trainer1}" alt="trainer" /><div class="cap"><strong>Trainer</strong>Chad Brown</div></div>
    <div class="tile"><img src="${uri.trainer2}" alt="trainer" /><div class="cap"><strong>Trainer</strong>Aidan O'Brien</div></div>
    <div class="tile"><img src="${uri.trainer3}" alt="trainer" /><div class="cap"><strong>Trainer</strong>Charlie Appleby</div></div>
  </div>
</section>

<section class="card" id="features">
  <h2>7. 功能清单</h2>
  <table>
    <tr><th>模块</th><th>说明</th><th>状态</th></tr>
    <tr><td>Phone Shell</td><td>整站 iPhone 17 Pro Max 画布 440×956</td><td class="ok">✓</td></tr>
    <tr><td>Safari Gate</td><td>动画 GIF 门禁 · IP 文案 · 不可关闭</td><td class="ok">✓</td></tr>
    <tr><td>Entry Splash</td><td>封面动画 · 点击进入 · 10s 进度</td><td class="ok">✓</td></tr>
    <tr><td>$100 Promo</td><td>首页闪屏后 10s 弹出</td><td class="ok">✓</td></tr>
    <tr><td>注册奖金</td><td>balance = 100 U</td><td class="ok">✓</td></tr>
    <tr><td>IP 语言</td><td>按国家自动；顶栏不显示 MY 国家码</td><td class="ok">✓</td></tr>
    <tr><td>底栏</td><td>首页 / 投注 / 充值 / 账户 / 更多</td><td class="ok">✓</td></tr>
    <tr><td>投注 / 赛卡</td><td>赛事、赛道、虚拟下单</td><td class="ok">✓</td></tr>
    <tr><td>充值</td><td>TRC20 / ETH 地址（U）</td><td class="ok">✓</td></tr>
    <tr><td>客服</td><td>高峰期回复 · 多语言</td><td class="ok">✓</td></tr>
  </table>
</section>

<section class="card" id="flows">
  <h2>8. 用户路径</h2>
  <h3>Safari 新访客</h3>
  <ol>
    <li>Safari 打开 → 无门禁</li>
    <li>闪屏进入 → 首页</li>
    <li>约 10 秒 → $100 弹窗 → 注册</li>
  </ol>
  <h3>非 Safari</h3>
  <ol>
    <li>门禁动画（见上方预览）</li>
    <li>点打开 Safari → 正常使用</li>
  </ol>
</section>

<section class="card" id="i18n">
  <h2>9. 语言 / IP</h2>
  <ul>
    <li>Middleware 按 IP/边缘国家选语言（如 MY → Bahasa Melayu）</li>
    <li>门禁 CTA、闪屏、优惠、导航同一套 i18n</li>
    <li>顶栏只显示语言名，不显示国家码</li>
  </ul>
</section>

<section class="card" id="tech">
  <h2>10. 技术栈</h2>
  <ul>
    <li>Next.js 15 · React 19 · Tailwind CSS 4</li>
    <li>Prisma + SQLite · NextAuth</li>
    <li>关键：<code>safari-gate.tsx</code> · <code>entry-splash.tsx</code> · <code>register-promo.tsx</code> · <code>phone-shell.tsx</code> · <code>middleware.ts</code></li>
  </ul>
</section>

<section class="card" id="build">
  <h2>11. 生产打包与资源路径</h2>
  <ol>
    <li><code>npm install</code></li>
    <li><code>npx prisma db push</code> · <code>npm run db:seed</code></li>
    <li><code>npm run build</code> → <code>npm run start</code></li>
  </ol>
  <p class="note">静态资源在 <code>public/</code>，代码用根路径 <code>/racing/…</code>。域名挂在<strong>根路径</strong>部署即可，不会因相对路径大面积 404。生产请设 <code>NEXTAUTH_URL=https://你的域名</code>。</p>
</section>

<section class="card" id="checklist">
  <h2>12. Safari 验收清单</h2>
  <table>
    <tr><th>#</th><th>步骤</th><th>期望</th></tr>
    <tr><td>1</td><td>iPhone Safari 打开线上链接</td><td>无门禁</td></tr>
    <tr><td>2</td><td>完成闪屏进首页</td><td>可滚动、底栏可用</td></tr>
    <tr><td>3</td><td>首页静置约 10 秒</td><td>$100 弹窗</td></tr>
    <tr><td>4</td><td>注册</td><td>余额 100 U</td></tr>
    <tr><td>5</td><td>Chrome/微信打开</td><td>出现门禁动画</td></tr>
    <tr><td>6</td><td>顶栏语言</td><td>无 MY 字样</td></tr>
  </table>
</section>

<footer>
  Global Race Hub 完整文档 · 含内嵌照片与 GIF 动画 · ${TODAY}<br />
  文件：桌面 <code>Global-Race-Hub-完整文档.html</code> · 单文件可转发 · 无需 ZIP
</footer>

</div>
</body>
</html>
`;

fs.writeFileSync(OUT, html, "utf8");
const sizeMb = (fs.statSync(OUT).size / (1024 * 1024)).toFixed(2);
console.log(`\\nWrote ${OUT}`);
console.log(`Size: ${sizeMb} MB`);
