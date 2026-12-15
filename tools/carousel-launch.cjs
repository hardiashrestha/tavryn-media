const fs = require('fs');
const { chromium } = require('playwright');
const mark = `<svg class="mark" viewBox="0 0 40 40" fill="none"><defs><linearGradient id="g" x1="5" y1="3" x2="35" y2="37" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d2e59f"/><stop offset="0.55" stop-color="#a8c66c"/><stop offset="1" stop-color="#e0804f"/></linearGradient></defs><path d="M18 4.15a4 4 0 0 1 4 0l11 6.35a4 4 0 0 1 2 3.46v12.08a4 4 0 0 1-2 3.46l-11 6.35a4 4 0 0 1-4 0l-11-6.35a4 4 0 0 1-2-3.46V13.96a4 4 0 0 1 2-3.46z" fill="url(#g)"/><path d="M12.5 15h6M21.5 15h6M20 18.5v10" stroke="#0b0a08" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const ff = [['Geist', 400, 'normal', 'Geist-400-normal'], ['Geist', 500, 'normal', 'Geist-500-normal'], ['Geist Mono', 400, 'normal', 'GeistMono-400-normal'], ['Instrument Serif', 400, 'italic', 'InstrumentSerif-400-italic']]
  .map(([f, w, s, n]) => `@font-face{font-family:'${f}';font-weight:${w};font-style:${s};src:url(fonts/${n}.woff2)}`).join('');
const css = `${ff}@page{size:1080px 1350px;margin:0}*{box-sizing:border-box;margin:0}
:root{--ink:#0a0907;--line:#2c2822;--moss:#b8e46c;--moss3:#dcf7a4;--sand:#ffd38a;--clay:#ff7a45;--mist:#f3ecdf;--muted:#b0a796;--subtle:#6e675b}
body{background:var(--ink);font-family:Geist;color:var(--mist);-webkit-font-smoothing:antialiased}
.s{width:1080px;height:1350px;position:relative;overflow:hidden;padding:96px 92px 84px;display:flex;flex-direction:column;page-break-after:always;background:radial-gradient(700px 560px at 100% 0%,rgba(184,228,108,.15),transparent 70%),radial-gradient(800px 600px at 0% 100%,rgba(255,122,69,.11),transparent 70%),var(--ink)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(243,236,223,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(243,236,223,.035) 1px,transparent 1px);background-size:72px 72px}
.top{display:flex;justify-content:space-between;align-items:center;position:relative}
.brand{display:flex;gap:18px;align-items:center}.mark{width:58px;height:58px}.brand span{font-size:40px;font-weight:500;letter-spacing:-.04em}
.pg{font-family:'Geist Mono';font-size:22px;letter-spacing:.14em;color:var(--subtle)}
.eb{font-family:'Geist Mono';text-transform:uppercase;letter-spacing:.16em;font-size:24px;color:var(--moss);margin-top:90px;position:relative}
h1{font-weight:500;font-size:104px;line-height:1.0;letter-spacing:-.045em;margin-top:30px;position:relative}
h2{font-weight:500;font-size:78px;line-height:1.04;letter-spacing:-.04em;margin-top:28px;position:relative}
em{font-family:'Instrument Serif';font-style:italic;font-weight:400;letter-spacing:-.01em;font-size:1.1em}
.gx{background:linear-gradient(90deg,var(--moss3),var(--moss) 40%,var(--sand) 72%,var(--clay));-webkit-background-clip:text;background-clip:text;color:transparent}
.lead{font-size:38px;line-height:1.38;color:var(--muted);margin-top:40px;position:relative;max-width:860px}.lead b{color:var(--mist);font-weight:500}
ul{list-style:none;padding:0;margin-top:52px;position:relative}
li{display:flex;gap:28px;align-items:baseline;padding:28px 0;border-top:1px solid var(--line);font-size:36px;line-height:1.3;color:var(--muted)}
li:last-child{border-bottom:1px solid var(--line)}li b{color:var(--mist);font-weight:500}
li .n{font-family:'Geist Mono';font-size:22px;color:var(--moss);letter-spacing:.1em;min-width:44px}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:56px;position:relative}
.st{border:1px solid var(--line);border-radius:28px;padding:34px;background:rgba(26,24,21,.7)}
.st .v{font-size:76px;font-weight:500;letter-spacing:-.04em;line-height:1}.st .l{font-size:27px;color:var(--muted);margin-top:16px;line-height:1.3}
.ft{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:30px;position:relative;font-family:'Geist Mono';font-size:21px;letter-spacing:.12em;color:var(--subtle);text-transform:uppercase}
.ft .sw{color:var(--moss);white-space:nowrap}
.src{font-family:Geist;text-transform:none;letter-spacing:0;font-size:19px;color:var(--subtle);max-width:760px;line-height:1.4}
.pill{display:inline-block;margin-top:60px;position:relative;font-size:40px;font-weight:500;color:var(--ink);background:linear-gradient(90deg,var(--moss3),var(--moss) 50%,var(--sand));border-radius:99px;padding:30px 52px;align-self:flex-start}
.box{margin-top:56px;border:1px solid rgba(184,228,108,.35);border-radius:32px;padding:48px;background:rgba(184,228,108,.05);position:relative}
.box p{font-size:40px;line-height:1.35}.box p+p{margin-top:24px;color:var(--muted);font-size:34px}
`;
const N = 7;
const top = i => `<div class="grid"></div><div class="top"><div class="brand">${mark}<span>tavryn</span></div><div class="pg">0${i} / 0${N}</div></div>`;
const ft = (l, r = 'Swipe →') => `<div class="ft"><span>${l}</span><span class="sw">${r}</span></div>`;
const slides = [
  `${top(1)}<div class="eb">CCTS readiness desk · India</div><h1>CreditLens is now <em class="gx">Tavryn.</em></h1><p class="lead">We help Indian companies get ready for the <b>Carbon Credit Trading Scheme (CCTS)</b>, and help project developers bring their projects into it.</p>${ft('tavryn.in/ccts')}`,
  `${top(2)}<div class="eb">Why now</div><h2>A carbon target, <em class="gx">for the first time.</em></h2><div class="stats"><div class="st"><div class="v gx">~490</div><div class="l">industrial plants with binding emission-intensity targets</div></div><div class="st"><div class="v gx">173</div><div class="l">of them are textile units</div></div><div class="st"><div class="v gx">Mar–Apr ’27</div><div class="l">first certificate trading expected, on the power exchanges</div></div><div class="st"><div class="v gx">Verified</div><div class="l">emissions data: for most plants, the first time a regulator asks</div></div></div>${ft('<span class="src">Sources: GHG Emission Intensity Target Amendment Rules (Jan 2026); CERC regulations (3 Sep 2026); S&amp;P Global (21 Oct, 12 Nov 2026).</span>')}`,
  `${top(3)}<div class="eb">For companies with a CCTS target</div><h2>Starting with <em class="gx">textiles.</em></h2><ul><li><span class="n">01</span><span><b>Target-gap check:</b> your likely shortfall or surplus, in certificates and rupees</span></li><li><span class="n">02</span><span><b>Verification-ready data:</b> production, fuel and power records in the shape verifiers ask for</span></li><li><span class="n">03</span><span><b>Onboarding:</b> registry and power exchange, step by step</span></li><li><span class="n">04</span><span><b>A buy, bank or sell plan</b> your CFO can act on</span></li></ul>${ft('For obligated units')}`,
  `${top(4)}<div class="eb">For carbon project developers</div><h2>Bring your project <em class="gx">into CCTS.</em></h2><ul><li><span class="n">01</span><span><b>Methodology:</b> choosing the right CCTS offset methodology for your project</span></li><li><span class="n">02</span><span><b>Groundwork:</b> documentation and additionality, before a verifier looks at it</span></li><li><span class="n">03</span><span><b>Registration support,</b> from first check to filing</span></li></ul>${ft('For project developers')}`,
  `${top(5)}<div class="eb">Coming next</div><h2>Tools you can <em class="gx">use.</em></h2><ul><li><span class="n">01</span><span><b>Free 2-page CCTS readiness check</b> for textile units <span style="color:var(--moss)">· out now</span></span></li><li><span class="n">02</span><span><b>A gap calculator</b> you can run on your own numbers</span></li><li><span class="n">03</span><span><b>Sector guides,</b> as each new sector’s targets are notified</span></li></ul>${ft('Comment “checklist” for the PDF')}`,
  `${top(6)}<div class="eb">How we work</div><h2>Independent, <em class="gx">by design.</em></h2><div class="box"><p>We don’t verify, broker or hold credits.</p><p>So our advice is only about what’s right for your plant or your project.</p></div>${ft('Tavryn')}`,
  `${top(7)}<div class="eb">Your unit has a CCTS target?</div><h1>Book a free <em class="gx">20-minute</em> readiness call.</h1><p class="lead">Developing a carbon project in India? Same link.</p><div class="pill">tavryn.in/ccts →</div>${ft('Follow Tavryn for weekly CCTS guides', '')}`,
];
fs.writeFileSync('/tmp/car/carousel.html', `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${slides.map(s => `<section class="s">${s}</section>`).join('')}</body></html>`);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto('file:///tmp/car/carousel.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.pdf({ path: '/tmp/car/tavryn-launch-carousel.pdf', width: '1080px', height: '1350px', printBackground: true, preferCSSPageSize: true });
  const els = await p.$$('section');
  for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `/tmp/car/slide-${i + 1}.jpg`, type: 'jpeg', quality: 90 });
  await b.close();
})();
