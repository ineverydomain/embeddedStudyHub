/* =========================================================
   Embedded Study Hub — interactive simulations & calculators
   Plain JS, no libraries. Each sim mounts into a [data-sim] host.
   ========================================================= */
(function () {
  'use strict';
  const S = window.Sims = {};
  const cleanups = [];
  S.cleanupAll = function () { while (cleanups.length) { try { cleanups.pop()(); } catch (e) { /* ignore */ } } };

  const fmt = (n, d = 2) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }) : '—');
  const fmtSmart = (n, d = 3) => {
    if (!Number.isFinite(n)) return '—';
    const a = Math.abs(n);
    if (a !== 0 && a < 0.01) return n.toExponential(2);
    return n.toLocaleString('en-US', { maximumFractionDigits: d });
  };
  const hex = (n, w = 2) => '0x' + Math.max(0, Math.round(n)).toString(16).toUpperCase().padStart(w, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const parseHex = (s) => {
    const t = String(s || '').trim();
    if (!/^(0x)?[0-9a-f]+$/i.test(t)) return null;
    return parseInt(t.replace(/^0x/i, ''), 16);
  };

  function define(id, meta, mountFn) { S[id] = Object.assign({}, meta, { mount: mountFn }); }
  function shell(id, body) {
    const m = S[id];
    return `<section class="sim-card" aria-label="${m.title}">
      <div class="sim-head">
        <span class="sim-ico" aria-hidden="true">${m.icon}</span>
        <div class="sim-titles"><span class="sim-kicker">Interactive simulation</span><h3>${m.title}</h3></div>
        <span class="pill teal">Live</span>
      </div>
      <div class="sim-body">${body}</div>
    </section>`;
  }
  const field = (label, control, forId, out) => `<div class="sim-field"><label for="${forId}"><span class="sf-label">${label}</span>${out != null ? `<output>${out}</output>` : ''}</label>${control}</div>`;
  const stat = (label, value, cls = '', span = false) => `<div class="stat-box ${cls} ${span ? 'span-2' : ''}"><span class="sb-label">${label}</span><span class="sb-value">${value}</span></div>`;

  /* =====================================================
     1. 8051 LED current & resistor
     ===================================================== */
  define('sim-led', {
    title: '8051 LED current & resistor calculator',
    blurb: 'Pick a resistor, supply and LED colour. See the current, resistor power and whether the 8051 pin can sink it directly.',
    icon: '💡'
  }, function (host) {
    host.innerHTML = shell('sim-led', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Choose the circuit values</h4>
          ${field('Resistor R', '<input id="ledR" type="range" min="100" max="2000" step="10" value="330">', 'ledR', '330 Ω')}
          ${field('Supply V<sub>CC</sub>', '<select id="ledVcc"><option value="5">5.0 V</option><option value="3.3">3.3 V</option></select>', 'ledVcc')}
          ${field('LED colour (forward voltage)', '<select id="ledColor"><option value="1.8">Red · V<sub>F</sub> = 1.8 V</option><option value="2.1">Yellow · 2.1 V</option><option value="2.2">Green · 2.2 V</option><option value="3.0">Blue / white · 3.0 V</option></select>', 'ledColor')}
          <div class="led-stage" aria-hidden="true">
            <span class="mcu-pin">+V<sub>CC</sub></span><span class="wire"></span><span class="res" id="ledResLabel">330 Ω</span><span class="wire"></span><span class="led" id="ledDot"></span><span class="wire"></span><span class="mcu-pin">P1.0 = 0<br>(sink)</span>
          </div>
          <p class="sim-note" style="text-align:center">Current path: +V<sub>CC</sub> → resistor → LED → P1.0. Writing <b>0</b> to the pin turns the LED ON (active-low sink).</p>
        </div>
        <div class="sim-panel">
          <h4>What the circuit does</h4>
          <div class="sim-out">
            ${stat('LED current', '—', '', true).replace('—', '<span id="ledI">—</span>')}
            ${stat('Resistor power', '<span id="ledP">—</span>')}
            ${stat('Pin sink current', '<span id="ledPin">—</span>')}
            ${stat('Voltage across R', '<span id="ledVr">—</span>')}
            ${stat('Verdict', '<span id="ledVerdict">—</span>', '', true)}
          </div>
          <div id="ledMsg"></div>
        </div>
      </div>
      <p class="sim-note"><b>Formula:</b> I = (V<sub>CC</sub> − V<sub>F</sub>) / R. A classic 8051 pin can sink roughly 10–15 mA safely (check your datasheet); for brighter LEDs or motors use a transistor / buffer driver.</p>`);
    const R = host.querySelector('#ledR'), Vcc = host.querySelector('#ledVcc'), color = host.querySelector('#ledColor');
    const outR = host.querySelector('#ledR').previousElementSibling.querySelector('output');
    const ledDot = host.querySelector('#ledDot');
    function update() {
      const r = Number(R.value), vcc = Number(Vcc.value), vf = Number(color.value);
      outR.textContent = r + ' Ω';
      host.querySelector('#ledResLabel').textContent = r + ' Ω';
      const vr = vcc - vf;
      const iMa = vr > 0 ? vr / r * 1000 : 0;
      const pMw = vr > 0 ? vr * vr / r * 1000 : 0;
      const colors = { '1.8': '#ff4d3d', '2.1': '#ffc233', '2.2': '#35d07f', '3.0': '#4d8dff' };
      const c = colors[color.value];
      ledDot.style.setProperty('--led', c);
      const bright = clamp(iMa / 12, 0, 1);
      ledDot.style.setProperty('--bright', String(Math.max(0.12, bright)));
      ledDot.style.setProperty('--glow', `${Math.round(4 + bright * 30)}px`);
      host.querySelector('#ledI').textContent = iMa > 0 ? fmt(iMa, 2) + ' mA' : '0 mA (LED off)';
      host.querySelector('#ledP').textContent = fmt(pMw, 2) + ' mW';
      host.querySelector('#ledPin').textContent = fmt(iMa, 2) + ' mA';
      host.querySelector('#ledVr').textContent = vr > 0 ? fmt(vr, 2) + ' V' : '0 V';
      const verdict = host.querySelector('#ledVerdict');
      const msg = host.querySelector('#ledMsg');
      if (vr <= 0) {
        verdict.textContent = 'Too low'; verdict.parentElement.className = 'stat-box warn span-2';
        msg.innerHTML = '<p class="sim-error">V<sub>CC</sub> is not greater than the LED forward voltage, so the LED cannot conduct. Choose 5 V or a lower-V<sub>F</sub> LED.</p>';
      } else if (iMa > 15) {
        verdict.textContent = 'Too much!'; verdict.parentElement.className = 'stat-box warn span-2';
        msg.innerHTML = `<p class="sim-error">${fmt(iMa, 1)} mA exceeds the safe sink current of a classic 8051 pin. Increase R above ${Math.ceil(vr / 0.015 / 10) * 10} Ω or use a transistor driver.</p>`;
      } else if (iMa > 10) {
        verdict.textContent = 'Borderline'; verdict.parentElement.className = 'stat-box accent span-2';
        msg.innerHTML = `<p class="sim-note">${fmt(iMa, 1)} mA is near the pin limit. It may work on a bench, but for a reliable product raise R a little or add a buffer.</p>`;
      } else if (iMa < 2) {
        verdict.textContent = 'Very dim'; verdict.parentElement.className = 'stat-box accent span-2';
        msg.innerHTML = '<p class="sim-note">Less than 2 mA — the LED will be dim. Try a smaller resistor (for example 330 Ω at 5 V gives about 10 mA).</p>';
      } else {
        verdict.textContent = 'Safe & bright'; verdict.parentElement.className = 'stat-box good span-2';
        msg.innerHTML = '<p class="sim-ok">Comfortably within the pin limit. This is the classic 330 Ω / 470 Ω LED circuit.</p>';
      }
    }
    [R, Vcc, color].forEach((el) => el.addEventListener('input', update));
    update();
  });

  /* =====================================================
     2. 8051 timer reload
     ===================================================== */
  define('sim-timer', {
    title: '8051 timer delay & reload calculator',
    blurb: 'Pick the crystal and a delay. Get the machine-cycle count, TH1/TL1 reload bytes, actual delay and error.',
    icon: '⏱️'
  }, function (host) {
    host.innerHTML = shell('sim-timer', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Delay requirements</h4>
          ${field('Crystal frequency f<sub>OSC</sub>', '<select id="tmF"><option value="11.0592">11.0592 MHz</option><option value="12" selected>12 MHz</option><option value="16">16 MHz</option><option value="20">20 MHz</option><option value="24">24 MHz</option></select>', 'tmF')}
          ${field('Timer mode', '<select id="tmMode"><option value="16">Mode 1 · 16-bit (max 65,536 counts)</option><option value="13">Mode 0 · 13-bit (max 8,192 counts)</option><option value="8">Mode 2 · 8-bit auto-reload (max 256 counts)</option></select>', 'tmMode')}
          ${field('Delay wanted (µs)', '<input id="tmDelay" type="number" min="1" max="100000" step="1" value="1000">', 'tmDelay')}
          <p class="sim-note">One 8051 machine cycle = 12 oscillator periods. The timer counts machine cycles, so resolution = 12 / f<sub>OSC</sub>.</p>
        </div>
        <div class="sim-panel">
          <h4>Reload values</h4>
          <div class="sim-out">
            ${stat('Machine cycle', '<span id="tmTc">—</span>')}
            ${stat('Counts needed', '<span id="tmCounts">—</span>')}
            ${stat('TH1 (high byte)', '<span id="tmTh">—</span>', 'accent')}
            ${stat('TL1 (low byte)', '<span id="tmTl">—</span>', 'accent')}
            ${stat('Actual delay', '<span id="tmActual">—</span>', '', true)}
            ${stat('Max delay in this mode', '<span id="tmMax">—</span>', '', true)}
          </div>
          <div id="tmMsg"></div>
        </div>
      </div>
      <div class="sim-kv" id="tmKv"></div>
      <p class="sim-note"><b>How to use:</b> load <code>TH1</code> and <code>TL1</code>, start the timer, and wait for <code>TF1</code> (poll it or enable the interrupt). With a 12 MHz crystal, 50 ms = 50,000 counts → reload 65,536 − 50,000 = 15,536 = <b>0x3CB0</b>.</p>`);
    const F = host.querySelector('#tmF'), MODE = host.querySelector('#tmMode'), D = host.querySelector('#tmDelay');
    function update() {
      const f = Number(F.value), mode = Number(MODE.value), delay = Number(D.value);
      const tc = 12 / f; // microseconds
      const maxCounts = mode === 16 ? 65536 : (mode === 13 ? 8192 : 256);
      const msg = host.querySelector('#tmMsg');
      const countsRaw = delay / tc;
      host.querySelector('#tmTc').textContent = fmtSmart(tc, 4) + ' µs';
      host.querySelector('#tmMax').textContent = fmtSmart(maxCounts * tc, 4) + ' µs';
      if (!(delay > 0)) {
        msg.innerHTML = '<p class="sim-error">Enter a positive delay.</p>';
        ['#tmCounts', '#tmTh', '#tmTl', '#tmActual'].forEach((s) => { host.querySelector(s).textContent = '—'; });
        host.querySelector('#tmKv').innerHTML = '';
        return;
      }
      let counts = Math.round(countsRaw);
      if (counts < 1) counts = 1;
      let tooLong = false;
      if (counts > maxCounts) { tooLong = true; counts = maxCounts; }
      const actual = counts * tc;
      const err = (actual - delay) / delay * 100;
      let reload, th, tl;
      if (mode === 16) { reload = (65536 - counts) & 0xFFFF; th = (reload >> 8) & 0xFF; tl = reload & 0xFF; }
      else if (mode === 13) { reload = (8192 - counts) & 0x1FFF; th = (reload >> 5) & 0xFF; tl = reload & 0x1F; }
      else { reload = (256 - (counts % 256)) & 0xFF; th = reload; tl = reload; }
      host.querySelector('#tmCounts').textContent = Math.round(countsRaw).toLocaleString() + (countsRaw !== Math.round(countsRaw) ? ' (rounded)' : '');
      host.querySelector('#tmTh').textContent = hex(th);
      host.querySelector('#tmTl').textContent = hex(tl);
      host.querySelector('#tmActual').textContent = fmtSmart(actual, 4) + ' µs';
      if (tooLong) {
        msg.innerHTML = `<p class="sim-error">This delay needs ${Math.round(countsRaw).toLocaleString()} counts, more than this mode holds. Use a longer mode, a prescaler (timer 2 / software loop) or a shorter delay. Showing the longest possible delay.</p>`;
      } else if (Math.abs(err) > 5) {
        msg.innerHTML = `<p class="sim-error">Quantisation error is ${fmt(err, 2)}%. Small delays with a slow crystal cannot be exact — pick a faster crystal or a longer delay.</p>`;
      } else {
        msg.innerHTML = `<p class="sim-ok">Reload value = ${reload} = ${hex(reload, 4)} · error = ${fmt(err, 2)}%.</p>`;
      }
      host.querySelector('#tmKv').innerHTML = `
        <div class="kv-row"><span>Reload value (decimal)</span><span>${maxCounts} − ${Math.round(counts)} = ${reload}</span></div>
        <div class="kv-row"><span>Registers</span><span>TH1 = ${hex(th)}, TL1 = ${hex(tl)}${mode === 8 ? '  (auto-reload: TH1 reloads TL1 on overflow)' : ''}</span></div>
        <div class="kv-row"><span>Actual delay vs wanted</span><span>${fmtSmart(actual, 4)} µs vs ${fmtSmart(delay, 4)} µs → error ${fmt(err, 2)}%</span></div>`;
    }
    [F, MODE, D].forEach((el) => el.addEventListener('input', update));
    update();
  });

  /* =====================================================
     3. 8051 UART baud rate (TH1)
     ===================================================== */
  define('sim-baud', {
    title: '8051 UART baud-rate & TH1 calculator',
    blurb: 'Choose crystal, SMOD and baud rate. See TH1 for Timer 1 mode 2 and the real baud rate with percentage error.',
    icon: '📡'
  }, function (host) {
    const bauds = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200];
    host.innerHTML = shell('sim-baud', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>UART setup</h4>
          ${field('Crystal frequency f<sub>OSC</sub>', '<select id="bdF"><option value="11.0592">11.0592 MHz (the baud-rate friendly crystal)</option><option value="12">12 MHz</option><option value="16">16 MHz</option><option value="20">20 MHz</option></select>', 'bdF')}
          ${field('SMOD bit (PCON.7)', '<select id="bdSmod"><option value="0">SMOD = 0 · divide by 1</option><option value="1">SMOD = 1 · double the baud rate</option></select>', 'bdSmod')}
          ${field('Baud rate wanted', `<select id="bdBaud">${bauds.map((b) => `<option value="${b}" ${b === 2400 ? 'selected' : ''}>${b} bps</option>`).join('')}</select>`, 'bdBaud')}
          <p class="sim-note">UART mode 1, Timer 1 in mode 2 (8-bit auto-reload). The formula: <b>Baud = 2<sup>SMOD</sup> × f<sub>OSC</sub> / [32 × 12 × (256 − TH1)]</b> = 2<sup>SMOD</sup> × f<sub>OSC</sub> / [384 × (256 − TH1)].</p>
        </div>
        <div class="sim-panel">
          <h4>Timer 1 reload and accuracy</h4>
          <div class="sim-out">
            ${stat('TH1 reload byte', '<span id="bdTh">—</span>', 'accent')}
            ${stat('Actual baud rate', '<span id="bdActual">—</span>')}
            ${stat('Error', '<span id="bdErr">—</span>', '', true)}
            ${stat('Timer 1 divide value', '<span id="bdDiv">—</span>')}
            ${stat('Frame time (8N1 = 10 bits)', '<span id="bdFrame">—</span>')}
          </div>
          <div id="bdMsg"></div>
        </div>
      </div>
      <div class="sim-kv" id="bdKv"></div>
      <p class="sim-note"><b>Exam favourite:</b> at f<sub>OSC</sub> = 11.0592 MHz, SMOD = 0 and 2400 baud, 256 − TH1 = 12 → TH1 = 244 = <b>0xF4</b>, giving exactly 2400 baud (0% error).</p>`);
    const F = host.querySelector('#bdF'), SM = host.querySelector('#bdSmod'), B = host.querySelector('#bdBaud');
    function update() {
      const f = Number(F.value) * 1e6, smod = Number(SM.value), baud = Number(B.value);
      const divExact = f * Math.pow(2, smod) / (384 * baud);
      const th = Math.round(256 - divExact);
      const msg = host.querySelector('#bdMsg');
      let valid = th >= 1 && th <= 255;
      let actual = valid ? f * Math.pow(2, smod) / (384 * (256 - th)) : 0;
      let err = valid ? (actual - baud) / baud * 100 : Infinity;
      host.querySelector('#bdTh').textContent = valid ? `${hex(th)}  (${th})` : 'not possible';
      host.querySelector('#bdActual').textContent = valid ? fmt(actual, 1) + ' bps' : '—';
      host.querySelector('#bdErr').textContent = valid ? fmt(err, 2) + '%' : '—';
      host.querySelector('#bdDiv').textContent = valid ? '256 − TH1 = ' + (256 - th) : '—';
      host.querySelector('#bdFrame').textContent = valid ? fmt(10 / actual * 1000, 3) + ' ms' : '—';
      const errBox = host.querySelector('#bdErr').parentElement;
      errBox.className = 'stat-box span-2 ' + (valid && Math.abs(err) < 2 ? 'good' : 'warn');
      if (!valid) {
        msg.innerHTML = `<p class="sim-error">With this crystal and SMOD setting, ${baud} baud would need a reload outside 1…255. Use SMOD = 1, a lower baud rate, or an 11.0592 MHz crystal.</p>`;
        host.querySelector('#bdKv').innerHTML = '';
      } else if (Math.abs(err) > 2) {
        msg.innerHTML = `<p class="sim-error">Error is ${fmt(err, 2)}% — above the ≈2% limit most UART receivers tolerate. Expect framing errors. An 11.0592 MHz crystal gives clean baud rates.</p>`;
        host.querySelector('#bdKv').innerHTML = `<div class="kv-row"><span>Ideal divider</span><span>f<sub>OSC</sub> × 2<sup>SMOD</sup> / (384 × baud) = ${fmt(divExact, 3)}</span></div><div class="kv-row"><span>Rounded TH1</span><span>256 − round(${fmt(divExact, 3)}) = ${th} = ${hex(th)}</span></div>`;
      } else {
        msg.innerHTML = `<p class="sim-ok">Good link: TH1 = ${hex(th)}, actual baud ${fmt(actual, 1)} bps, error ${fmt(err, 2)}%.</p>`;
        host.querySelector('#bdKv').innerHTML = `<div class="kv-row"><span>Ideal divider</span><span>f<sub>OSC</sub> × 2<sup>SMOD</sup> / (384 × baud) = ${fmt(divExact, 3)}</span></div><div class="kv-row"><span>TH1 = TL1 reload</span><span>${th} = ${hex(th)}  →  256 − TH1 = ${256 - th}</span></div>`;
      }
    }
    [F, SM, B].forEach((el) => el.addEventListener('input', update));
    update();
  });

  /* =====================================================
     4. Watchdog timer demo
     ===================================================== */
  define('sim-wdt', {
    title: 'Watchdog timer — kick it or get reset',
    blurb: 'A live countdown. Let the task hang and watch the watchdog miss its service, time out and reset the MCU.',
    icon: '🐕'
  }, function (host) {
    host.innerHTML = shell('sim-wdt', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Watchdog settings</h4>
          ${field('Timeout period', '<input id="wdTimeout" type="range" min="1" max="8" step="0.5" value="3">', 'wdTimeout', '3.0 s')}
          ${field('Task feeds it every', '<input id="wdFeed" type="range" min="0.2" max="6" step="0.1" value="1.5">', 'wdFeed', '1.5 s')}
          <div class="sim-btns">
            <button class="sim-btn danger" id="wdHang" type="button">Let the task hang</button>
            <button class="sim-btn" id="wdKick" type="button">Kick manually (CLRWDT)</button>
            <button class="sim-btn" id="wdRestart" type="button">Restart MCU</button>
          </div>
        </div>
        <div class="sim-panel">
          <h4>Watchdog counter</h4>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="sim-status" id="wdStatus">Running</span><span class="sim-status" id="wdLeft" style="font-family:var(--font-mono)">3.0 s left</span></div>
          <div class="wd-track"><div class="wd-fill" id="wdFill"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);font-weight:700"><span>TIMEOUT → 0</span><span>TIMEOUT = RESET/NMI</span></div>
          <p class="sim-note" id="wdNote">The task is feeding the watchdog on time. Shorten the timeout or press “Let the task hang” to see what happens when the kick stops.</p>
        </div>
      </div>
      <p class="sim-note"><b>Why it matters:</b> a watchdog is an independent timer. If software hangs, the counter overflows and forces the MCU into a known reset state. Windowed watchdogs also flag a kick that comes <i>too early</i>, catching runaway loops.</p>`);
    const timeoutEl = host.querySelector('#wdTimeout'), feedEl = host.querySelector('#wdFeed'), fill = host.querySelector('#wdFill'), status = host.querySelector('#wdStatus'), left = host.querySelector('#wdLeft'), note = host.querySelector('#wdNote'), hangBtn = host.querySelector('#wdHang');
    const outT = timeoutEl.previousElementSibling.querySelector('output'), outF = feedEl.previousElementSibling.querySelector('output');
    let timeout = 3, feedEvery = 1.5, remaining = 3, hung = false, reset = false, lastTime = performance.now(), lastFeed = performance.now();
    function paint() {
      const pct = clamp(remaining / timeout * 100, 0, 100);
      fill.style.width = pct + '%';
      fill.classList.toggle('low', pct < 30 && !reset);
      fill.classList.toggle('dead', reset);
      left.textContent = reset ? '0.0 s — TIMEOUT' : fmt(Math.max(0, remaining), 1) + ' s left';
      if (reset) {
        status.textContent = 'RESET — watchdog timeout'; status.className = 'sim-status reset';
        note.innerHTML = '<b>The kick stopped.</b> The WDT counter reached zero and reset the MCU. In a real product the reset vector would restart the firmware, log a fault flag and recover.';
      } else if (hung) {
        status.textContent = 'Task hung — no kick'; status.className = 'sim-status hung';
        note.innerHTML = 'The task is stuck in a loop or waiting forever, so <code>CLRWDT</code> is never executed. The counter is running down…';
      } else {
        status.textContent = 'Running — auto-feeding'; status.className = 'sim-status';
        note.innerHTML = 'The task kicks the watchdog every ' + fmt(feedEvery, 1) + ' s. As long as the kick arrives before the ' + fmt(timeout, 1) + ' s timeout, the MCU keeps running.';
      }
      hangBtn.textContent = hung ? 'Resume the task' : 'Let the task hang';
      hangBtn.classList.toggle('on', hung);
    }
    function updateLabels() { outT.textContent = fmt(timeout, 1) + ' s'; outF.textContent = fmt(feedEvery, 1) + ' s'; }
    timeoutEl.addEventListener('input', () => { timeout = Number(timeoutEl.value); remaining = Math.min(remaining, timeout); if (!hung && !reset) remaining = timeout; lastFeed = performance.now(); updateLabels(); paint(); });
    feedEl.addEventListener('input', () => { feedEvery = Number(feedEl.value); lastFeed = performance.now(); updateLabels(); paint(); });
    hangBtn.addEventListener('click', () => {
      if (reset) return;
      hung = !hung; if (!hung) { lastFeed = performance.now(); remaining = timeout; }
      paint();
    });
    host.querySelector('#wdKick').addEventListener('click', () => {
      if (reset) return;
      lastFeed = performance.now(); remaining = timeout; paint();
    });
    host.querySelector('#wdRestart').addEventListener('click', () => {
      reset = false; hung = false; remaining = timeout; const now = performance.now(); lastTime = now; lastFeed = now; paint();
    });
    const timer = setInterval(() => {
      if (!host.isConnected) { clearInterval(timer); return; }
      const now = performance.now(), dt = (now - lastTime) / 1000; lastTime = now;
      if (reset) return;
      if (!hung && now - lastFeed >= feedEvery * 1000) { lastFeed = now; remaining = timeout; paint(); return; }
      remaining -= dt;
      if (remaining <= 0) { remaining = 0; reset = true; }
      paint();
    }, 100);
    cleanups.push(() => clearInterval(timer));
    updateLabels(); paint();
  });

  /* =====================================================
     5. I2C waveform generator
     ===================================================== */
  function i2cSvg(addr, rw, data) {
    const bits = [];
    for (let i = 6; i >= 0; i--) bits.push({ v: (addr >> i) & 1, lab: 'A' + i });
    bits.push({ v: rw, lab: 'R/W' });
    bits.push({ v: 0, lab: 'ACK' });
    for (let i = 7; i >= 0; i--) bits.push({ v: (data >> i) & 1, lab: 'D' + i });
    bits.push({ v: 0, lab: 'ACK' });
    const x0 = 108, cw = 42, ySH = 84, ySL = 130, yDH = 194, yDL = 240, n = bits.length, xEnd = x0 + n * cw;
    let scl = `M20 ${ySH} H${x0} V${ySL} H${x0 + 8} V${ySH}`;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * cw;
      scl += ` H${a + 8} V${ySL} H${a + 34} V${ySH} H${a + cw}`;
      if (i < n - 1) scl += ` V${ySL} H${a + cw + 8} V${ySH}`;
    }
    scl += ` H${xEnd + 6} V${ySL} H${xEnd + 22} V${ySH} H${xEnd + 72}`;
    let sda = `M20 ${yDH} H62 V${yDL} H${x0}`;
    let prev = 0;
    bits.forEach((b, i) => {
      const a = x0 + i * cw;
      if (b.v !== prev) { sda += ` V${b.v ? yDH : yDL}`; prev = b.v; }
      sda += ` H${a + cw}`;
    });
    sda += ` H${xEnd + 22} V${yDH} H${xEnd + 72}`;
    let svg = `<svg viewBox="0 0 1000 326" role="img" aria-label="I2C waveform for address ${hex(addr)} data ${hex(data)}">`;
    svg += `<text x="500" y="24" text-anchor="middle" class="dg-text">Address ${hex(addr)} · ${rw ? 'READ' : 'WRITE'} · data ${hex(data)}</text>`;
    svg += `<text x="20" y="${ySH - 10}" class="dg-mono">SCL</text><text x="20" y="${yDH - 10}" class="dg-mono">SDA</text>`;
    svg += `<path d="${scl}" class="dg-line-teal" stroke-width="2.4"/><path d="${sda}" class="dg-line-accent" stroke-width="2.4"/>`;
    svg += `<text x="66" y="270" text-anchor="middle" class="dg-text" style="font-size:11px">START</text><text x="66" y="286" text-anchor="middle" class="dg-sub">SDA falls while SCL high</text>`;
    svg += `<text x="${xEnd + 34}" y="270" text-anchor="middle" class="dg-text" style="font-size:11px">STOP</text><text x="${xEnd + 34}" y="286" text-anchor="middle" class="dg-sub">SDA rises while SCL high</text>`;
    bits.forEach((b, i) => {
      const a = x0 + i * cw;
      svg += `<text x="${a + cw / 2}" y="258" text-anchor="middle" class="dg-mono" style="font-size:9.5px">${b.lab}</text><text x="${a + cw / 2}" y="276" text-anchor="middle" class="dg-mono-muted" style="font-size:9px">${b.v}</text>`;
    });
    svg += `<path d="M${x0} 58 V50 H${x0 + 9 * cw} V58" class="dg-line"/><text x="${x0 + 4.5 * cw}" y="44" text-anchor="middle" class="dg-sub">Address byte: 7-bit address + R/W (${hex((addr << 1) | rw)})</text>`;
    svg += `<path d="M${x0 + 9 * cw} 58 V50 H${x0 + 18 * cw} V58" class="dg-line"/><text x="${x0 + 13.5 * cw}" y="44" text-anchor="middle" class="dg-sub">Data byte: ${hex(data)} (${rw ? 'slave → master' : 'master → slave'})</text>`;
    svg += `<text x="500" y="310" text-anchor="middle" class="dg-sub">ACK = receiver pulls SDA low on the 9th clock. Each byte is 8 data bits + 1 acknowledge bit.</text></svg>`;
    return svg;
  }
  define('sim-i2c', {
    title: 'I²C waveform generator',
    blurb: 'Type a 7-bit address and a data byte; see the START, address, ACK, data and STOP conditions drawn bit by bit.',
    icon: '🔗'
  }, function (host) {
    host.innerHTML = shell('sim-i2c', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Transaction</h4>
          <div class="sim-row">
            ${field('7-bit address (hex)', '<input id="i2cAddr" type="text" value="0x50" spellcheck="false" autocomplete="off">', 'i2cAddr')}
            ${field('Data byte (hex)', '<input id="i2cData" type="text" value="0xA5" spellcheck="false" autocomplete="off">', 'i2cData')}
          </div>
          ${field('Direction (R/W bit)', '<select id="i2cRw"><option value="0">Write (R/W = 0)</option><option value="1">Read (R/W = 1)</option></select>', 'i2cRw')}
          <div class="sim-out" style="margin-top:10px">
            ${stat('Address byte on the bus', '<span id="i2cByte">—</span>', 'accent')}
            ${stat('Total clock pulses', '<span id="i2cClocks">—</span>')}
          </div>
          <div id="i2cMsg"></div>
        </div>
        <div class="sim-panel">
          <h4>How to read it</h4>
          <div class="sim-kv">
            <div class="kv-row"><span>START</span><span>SDA pulled low while SCL is high</span></div>
            <div class="kv-row"><span>Address + R/W</span><span>7 address bits (MSB first) + 1 direction bit</span></div>
            <div class="kv-row"><span>ACK</span><span>Receiver leaves SDA low on the 9th clock</span></div>
            <div class="kv-row"><span>Data</span><span>8 bits, MSB first, followed by another ACK</span></div>
            <div class="kv-row"><span>STOP</span><span>SDA released high while SCL is high</span></div>
          </div>
          <p class="sim-note">Only two wires: SDA and SCL, both open-drain with pull-up resistors. “1” = line released, “0” = device pulls it low.</p>
        </div>
      </div>
      <div class="diagram-canvas" id="i2cOut" style="padding:12px 0 0"></div>
      <p class="sim-note"><b>Worked check:</b> address <code>0x50</code> + write → (0x50 &lt;&lt; 1) | 0 = <code>0xA0</code>. Same address + read → <code>0xA1</code>.</p>`);
    const addr = host.querySelector('#i2cAddr'), data = host.querySelector('#i2cData'), rw = host.querySelector('#i2cRw');
    let last = { a: 0x50, d: 0xA5, r: 0 };
    function update() {
      const a = parseHex(addr.value), d = parseHex(data.value), r = Number(rw.value);
      const msg = host.querySelector('#i2cMsg');
      if (a === null || a > 0x7F || d === null || d > 0xFF) {
        msg.innerHTML = '<p class="sim-error">Address must be 00–7F (7 bits) and data 00–FF, in hex — for example 0x50 and 0xA5. Showing the last valid transaction.</p>';
      } else {
        last = { a: a, d: d, r: r };
        msg.innerHTML = `<p class="sim-ok">${hex(a)} is ${r ? 'read from' : 'written to'} slave register/data byte ${hex(d)}.</p>`;
      }
      host.querySelector('#i2cOut').innerHTML = i2cSvg(last.a, last.r, last.d);
      host.querySelector('#i2cByte').textContent = hex((last.a << 1) | last.r);
      host.querySelector('#i2cClocks').textContent = '18 (9 per byte)';
    }
    [addr, data, rw].forEach((el) => el.addEventListener('input', update));
    update();
  });

  /* =====================================================
     6. CAN arbitration
     ===================================================== */
  define('sim-can', {
    title: 'CAN bus arbitration — lowest ID wins',
    blurb: 'Three nodes start transmitting together. Step through the identifier bits and watch nodes with a recessive 1 lose to the dominant 0.',
    icon: '🚗'
  }, function (host) {
    host.innerHTML = shell('sim-can', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Nodes' 11-bit identifiers (hex)</h4>
          <div class="sim-row">
            ${field('Node A', '<input id="canA" type="text" value="0x12" spellcheck="false">', 'canA')}
            ${field('Node B', '<input id="canB" type="text" value="0x25" spellcheck="false">', 'canB')}
            ${field('Node C', '<input id="canC" type="text" value="0x0A" spellcheck="false">', 'canC')}
          </div>
          <div class="sim-btns">
            <button class="sim-btn primary" id="canStep" type="button">Next bit →</button>
            <button class="sim-btn" id="canAuto" type="button">Auto play</button>
            <button class="sim-btn" id="canReset" type="button">Reset</button>
          </div>
          <div id="canMsg"></div>
        </div>
        <div class="sim-panel">
          <h4>Wired-AND bus rule</h4>
          <div class="sim-kv">
            <div class="kv-row"><span>Dominant bit</span><span>0 — any node pulling low wins</span></div>
            <div class="kv-row"><span>Recessive bit</span><span>1 — only if every node releases</span></div>
            <div class="kv-row"><span>Arbitration</span><span>A node sending 1 while bus is 0 loses and stops transmitting</span></div>
            <div class="kv-row"><span>Result</span><span>Lowest numeric identifier gets the bus — no data destroyed</span></div>
          </div>
          <p class="sim-note">The winner continues without knowing it collided; losers become receivers and retry when the bus is idle.</p>
        </div>
      </div>
      <div class="gantt-scroll" id="canOut"></div>
      <p class="sim-note"><b>Try this:</b> set A = 0x12, B = 0x25, C = 0x0A. C wins because it is the first to send a 0 where another node sends a 1.</p>`);
    const A = host.querySelector('#canA'), B = host.querySelector('#canB'), C = host.querySelector('#canC');
    const btnStep = host.querySelector('#canStep'), btnAuto = host.querySelector('#canAuto'), btnReset = host.querySelector('#canReset');
    let step = 0, autoTimer = null, ids = [0x12, 0x25, 0x0A], trace = [], valid = true;
    const names = ['A', 'B', 'C'], cols = ['#3b6fe0', '#d99a2b', '#14a394'];
    function buildTrace() {
      const alive = [true, true, true];
      trace = [];
      for (let k = 0; k < 11; k++) {
        const bit = 10 - k;
        const cells = ids.map((id, i) => alive[i] ? ((id >> bit) & 1) : null);
        let bus = 1;
        cells.forEach((b) => { if (b === 0) bus = 0; });
        const lost = [];
        cells.forEach((b, i) => { if (b === 1 && bus === 0) { alive[i] = false; lost.push(i); } });
        trace.push({ bit: bit, cells: cells, bus: bus, lost: lost });
      }
    }
    function render() {
      if (!valid) return;
      const left = 122, top = 34, cw = 56, ch = 34, W = left + 11 * cw + 24, H = 40 + 4 * ch + 34;
      let s = `<svg viewBox="0 0 ${W} ${H}" style="min-width:620px">`;
      s += `<text x="${left + 5.5 * cw}" y="18" text-anchor="middle" class="dg-sub">Identifier bits, MSB first (bit 10 → bit 0)</text>`;
      for (let k = 0; k < 11; k++) s += `<text x="${left + k * cw + cw / 2}" y="${top - 8}" text-anchor="middle" class="dg-mono-muted" style="font-size:9px">ID${10 - k}</text>`;
      ['Node A', 'Node B', 'Node C', 'BUS'].forEach((lab, r) => {
        const y = top + r * ch;
        s += `<text x="${left - 12}" y="${y + 22}" text-anchor="end" class="dg-text" style="font-size:11.5px">${lab}</text>`;
        if (r < 3) s += `<rect x="${left - 8}" y="${y + 18}" width="8" height="8" rx="2" fill="${cols[r]}"/>`;
        for (let k = 0; k < 11; k++) {
          const x = left + k * cw, cellX = x + 5, cellY = y + 6, cwCell = cw - 10, chCell = 22;
          let bg = 'dg-box-soft', txt_ = '·', tcls = 'dg-mono-muted', extra = '';
          const tr = trace[k];
          if (k < step) {
            if (r < 3) {
              const v = tr.cells[r];
              if (v === null) { bg = 'none'; txt_ = '×'; tcls = 'dg-mono-muted'; extra = 'stroke="var(--line)" stroke-dasharray="2 3"'; }
              else { bg = v === 0 ? 'dg-box-accent' : 'dg-box'; txt_ = String(v); tcls = 'dg-mono'; }
            } else { bg = tr.bus === 0 ? 'dg-box-gold' : 'dg-box-blue'; txt_ = String(tr.bus); tcls = 'dg-mono'; }
          }
          s += `<rect x="${cellX}" y="${cellY}" width="${cwCell}" height="${chCell}" rx="6" class="${bg}" ${extra}/><text x="${cellX + cwCell / 2}" y="${cellY + 16}" text-anchor="middle" class="${tcls}" style="font-size:11px">${txt_}</text>`;
          if (k === step - 1 && r < 3 && tr.lost.includes(r)) s += `<rect x="${cellX}" y="${cellY}" width="${cwCell}" height="${chCell}" rx="6" fill="none" stroke="var(--red)" stroke-width="2"/>`;
        }
        s += `<line x1="${left}" y1="${y + ch + 2}" x2="${left + 11 * cw}" y2="${y + ch + 2}" class="dg-line-soft"/>`;
      });
      const winner = ids.map((id, i) => ({ id: id, i: i })).sort((a, b) => a.id - b.id)[0];
      let bottom = '';
      if (step === 0) bottom = 'Press “Next bit” or “Auto play” to start sending the identifier.';
      else if (step < 11) bottom = `After bit ID${10 - (step - 1)}: bus is ${trace[step - 1].bus === 0 ? 'DOMINANT (0)' : 'RECESSIVE (1)'}. Nodes still in contention: ${names.filter((n, i) => trace.slice(0, step).every((t) => !t.lost.includes(i))).join(', ') || '—'}.`;
      else bottom = `Arbitration finished: Node ${names[winner.i]} (${hex(winner.id, 3)}) wins the bus. ${ids.filter((id, i) => i !== winner.i).map((id, j) => `Node ${names.filter((x, xi) => xi !== winner.i)[j]} lost and waits.`).join(' ')}`;
      s += `<text x="${left}" y="${H - 14}" class="dg-sub" style="font-size:11px">${bottom}</text></svg>`;
      host.querySelector('#canOut').innerHTML = s;
      const msg = host.querySelector('#canMsg');
      const whileLost = step === 0 ? 'ready' : (step === 11 ? 'Arbitration complete.' : 'Transmitting…');
      msg.innerHTML = valid ? `<p class="sim-note"><b>State:</b> ${whileLost}  ·  <b>Winner:</b> Node ${names[winner.i]} (${hex(winner.id, 3)})</p>` : '';
      btnStep.disabled = step >= 11;
      if (step >= 11) stopAuto();
    }
    function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } btnAuto.textContent = 'Auto play'; btnAuto.classList.remove('on'); }
    function readInputs() {
      const a = parseHex(A.value), b = parseHex(B.value), c = parseHex(C.value);
      const err = host.querySelector('#canMsg');
      if (a === null || b === null || c === null || a > 0x7FF || b > 0x7FF || c > 0x7FF) {
        valid = false; stopAuto();
        err.innerHTML = '<p class="sim-error">Each identifier must be a hex value from 0x000 to 0x7FF (11 bits).</p>';
        return;
      }
      ids = [a, b, c]; valid = true; step = 0; buildTrace(); render();
    }
    btnStep.addEventListener('click', () => { if (!valid || step >= 11) return; step++; render(); });
    btnReset.addEventListener('click', () => { stopAuto(); step = 0; render(); });
    btnAuto.addEventListener('click', () => {
      if (!valid) return;
      if (autoTimer) { stopAuto(); return; }
      if (step >= 11) step = 0;
      btnAuto.textContent = 'Pause'; btnAuto.classList.add('on');
      autoTimer = setInterval(() => {
        if (!host.isConnected) { clearInterval(autoTimer); autoTimer = null; return; }
        if (step >= 11) { stopAuto(); return; }
        step++; render();
      }, 650);
      render();
    });
    [A, B, C].forEach((el) => el.addEventListener('input', readInputs));
    cleanups.push(stopAuto);
    buildTrace(); render();
  });

  /* =====================================================
     7. Interrupt latency budget calculator
     ===================================================== */
  define('sim-latency', {
    title: 'Interrupt latency budget calculator',
    blurb: 'Build the worst-case interrupt latency from clock, instruction boundary, vectoring, context save and masked time.',
    icon: '⚡'
  }, function (host) {
    host.innerHTML = shell('sim-latency', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Processor &amp; handler assumptions</h4>
          <div class="sim-row">
            ${field('Clock f<sub>CLK</sub> (MHz)', '<input id="latF" type="number" min="1" max="2000" step="1" value="80">', 'latF')}
            ${field('Hardware sync cycles', '<input id="latHw" type="number" min="0" max="100" step="1" value="3">', 'latHw')}
          </div>
          <div class="sim-row">
            ${field('Longest instruction (cycles)', '<input id="latInst" type="number" min="1" max="100" step="1" value="4">', 'latInst')}
            ${field('Vector fetch (cycles)', '<input id="latVec" type="number" min="0" max="100" step="1" value="4">', 'latVec')}
          </div>
          <div class="sim-row">
            ${field('Registers saved', '<input id="latRegs" type="number" min="0" max="64" step="1" value="16">', 'latRegs')}
            ${field('Cycles per save/restore', '<input id="latCpr" type="number" min="0" max="10" step="0.5" value="1.5">', 'latCpr')}
          </div>
          ${field('Interrupts masked / critical section (µs)', '<input id="latMask" type="number" min="0" max="1000" step="0.1" value="0">', 'latMask')}
        </div>
        <div class="sim-panel">
          <h4>Worst-case latency</h4>
          <div class="sim-out">
            ${stat('Total latency', '<span id="latTotal">—</span>', 'accent', true)}
            ${stat('In clock cycles', '<span id="latCycles">—</span>')}
            ${stat('Masked time', '<span id="latMaskOut">—</span>')}
            ${stat('Save + restore', '<span id="latSave">—</span>', '', true)}
            ${stat('Fastest interrupt rate (ceiling)', '<span id="latRate">—</span>', '', true)}
          </div>
          <div class="sim-kv" id="latKv"></div>
          <div id="latMsg"></div>
        </div>
      </div>
      <p class="sim-note"><b>Worst-case latency:</b> L<sub>max</sub> = L<sub>hw</sub> + T<sub>inst,max</sub> + T<sub>save</sub> + T<sub>vec</sub> + T<sub>block</sub>. Here T<sub>save</sub> = 2 × N<sub>saved</sub> × cycles-per-register (save on entry + restore on exit), and time = cycles / f<sub>CLK</sub>.</p>`);
    const keys = ['latF', 'latHw', 'latInst', 'latVec', 'latRegs', 'latCpr', 'latMask'];
    function update() {
      const v = {}; keys.forEach((k) => { v[k] = Number(host.querySelector('#' + k).value); });
      const f = Math.max(v.latF, 0.001);
      const hw = Math.max(0, v.latHw), inst = Math.max(0, v.latInst), vec = Math.max(0, v.latVec), regs = Math.max(0, v.latRegs), cpr = Math.max(0, v.latCpr), mask = Math.max(0, v.latMask);
      const saveCycles = 2 * regs * cpr;
      const coreCycles = hw + inst + vec + saveCycles;
      const coreUs = coreCycles / f;
      const totalUs = coreUs + mask;
      const totalCyclesEq = totalUs * f;
      host.querySelector('#latTotal').textContent = totalUs >= 1 ? fmt(totalUs, 3) + ' µs' : fmt(totalUs * 1000, 1) + ' ns';
      host.querySelector('#latCycles').textContent = fmtSmart(totalCyclesEq, 2) + ' cycles';
      host.querySelector('#latMaskOut').textContent = fmt(mask, 2) + ' µs';
      host.querySelector('#latSave').textContent = fmt(saveCycles, 1) + ' cyc · ' + fmtSmart(saveCycles / f, 3) + ' µs';
      host.querySelector('#latRate').textContent = totalUs > 0 ? fmt(1000 / totalUs, 0) + ' k/s' : '—';
      host.querySelector('#latKv').innerHTML = `
        <div class="kv-row"><span>Hardware synchronisation</span><span>${hw} cyc = ${fmtSmart(hw / f, 3)} µs</span></div>
        <div class="kv-row"><span>Finish longest instruction</span><span>${inst} cyc = ${fmtSmart(inst / f, 3)} µs</span></div>
        <div class="kv-row"><span>Vector fetch + jump</span><span>${vec} cyc = ${fmtSmart(vec / f, 3)} µs</span></div>
        <div class="kv-row"><span>Context save + restore</span><span>2 × ${regs} × ${cpr} = ${fmt(saveCycles, 1)} cyc = ${fmtSmart(saveCycles / f, 3)} µs</span></div>
        <div class="kv-row"><span>Masked / critical-section wait</span><span>${fmt(mask, 2)} µs</span></div>`;
      host.querySelector('#latMsg').innerHTML = mask > coreUs ? '<p class="sim-error">Masked time dominates the budget. Disabling interrupts for long critical sections is the usual cause of missed real-time deadlines — shorten them.</p>' : '<p class="sim-ok">Remember: this is time until the first ISR instruction executes. Response time also includes the ISR body and any higher-priority ISR already running.</p>';
    }
    keys.forEach((k) => host.querySelector('#' + k).addEventListener('input', update));
    update();
  });

  /* =====================================================
     8. Rate Monotonic vs EDF scheduler
     ===================================================== */
  define('sim-sched', {
    title: 'Rate Monotonic vs EDF — live Gantt simulator',
    blurb: 'Edit three periodic tasks, then compare fixed-priority RM against dynamic-priority EDF over one hyperperiod. Watch deadlines miss in real time.',
    icon: '📊'
  }, function (host) {
    const names = ['A', 'B', 'C'];
    const colors = ['#3b6fe0', '#d99a2b', '#14a394'];
    host.innerHTML = shell('sim-sched', `
      <div class="sim-panel" style="margin-bottom:12px">
        <h4>Periodic task set (integers; D ≤ T)</h4>
        <table class="task-table" aria-label="Task set editor">
          <thead><tr><th>Task</th><th>C (execution)</th><th>T (period)</th><th>D (relative deadline)</th></tr></thead>
          <tbody>
            ${names.map((n, i) => `<tr>
              <td class="task-name"><span class="task-dot" style="background:${colors[i]}"></span>τ${i + 1} · ${n}</td>
              <td><input id="sc${i}C" type="number" min="1" max="40" step="1" value="${[1, 2, 2][i]}" aria-label="Task ${n} execution time"></td>
              <td><input id="sc${i}T" type="number" min="1" max="40" step="1" value="${[4, 6, 12][i]}" aria-label="Task ${n} period"></td>
              <td><input id="sc${i}D" type="number" min="1" max="40" step="1" value="${[4, 6, 12][i]}" aria-label="Task ${n} deadline"></td>
            </tr>`).join('')}
          </tbody>
        </table>
        <div class="sim-btns">
          <button class="sim-btn" type="button" id="scPresetClassic">Classic set (U = 0.75)</button>
          <button class="sim-btn" type="button" id="scPresetTight">Overloaded: C = 2,2,2 (U = 1.0)</button>
          <button class="sim-btn" type="button" id="scPresetHarmonic">Harmonic periods (U = 0.94)</button>
        </div>
        <div id="scError"></div>
      </div>
      <div class="sim-out" id="scStats" style="margin-bottom:4px"></div>
      <div class="sim-legend">
        ${names.map((n, i) => `<span><i style="background:${colors[i]}"></i>τ${i + 1} (${n})</span>`).join('')}
        <span><i style="background:var(--red)"></i>deadline missed</span>
      </div>
      <div class="gantt-scroll" id="scGantt"></div>
      <div id="scTable"></div>
      <p class="sim-note"><b>How the simulator works:</b> all tasks release together at t = 0 (the critical instant) and are scheduled for one hyperperiod. RM always runs the ready task with the <i>shortest period</i>. EDF always runs the ready job with the <i>earliest absolute deadline</i> (release + D). A red ✗ marks a job that finished after its deadline. U = Σ C<sub>i</sub>/T<sub>i</sub>; the Liu–Layland sufficient bound is U<sub>LL</sub>(n) = n(2<sup>1/n</sup> − 1).</p>`);
    const btnIds = ['scPresetClassic', 'scPresetTight', 'scPresetHarmonic'];
    const input = (i, k) => host.querySelector(`#sc${i}${k}`);
    function gcd(a, b) { while (b) { const t = a % b; a = b; b = t; } return a; }
    const lcm = (a, b) => a / gcd(a, b) * b;
    function readTasks() {
      const tasks = [];
      for (let i = 0; i < 3; i++) {
        const C = Number(input(i, 'C').value), T = Number(input(i, 'T').value), D = Number(input(i, 'D').value);
        if (!Number.isInteger(C) || !Number.isInteger(T) || !Number.isInteger(D) || C < 1 || T < 1 || T > 40 || D < 1 || D > T || C > 40) return { error: 'Use whole numbers: C ≥ 1, 1 ≤ D ≤ T ≤ 40 (periods ≤ 40 keep the hyperperiod drawable).' };
        if (C > T) return { error: `τ${i + 1}: C cannot be larger than T.` };
        tasks.push({ C: C, T: T, D: D, i: i });
      }
      return { tasks: tasks };
    }
    function simulate(tasks, H, mode) {
      let jobs = [], timeline = [], misses = [], maxResp = [0, 0, 0], doneCount = [0, 0, 0];
      for (let t = 0; t < H; t++) {
        tasks.forEach((tk) => { if (t % tk.T === 0) jobs.push({ task: tk.i, rel: t, rem: tk.C, dl: t + tk.D, done: null }); });
        const ready = jobs.filter((j) => j.rel <= t && j.rem > 0);
        let chosen = null;
        if (ready.length) {
          if (mode === 'EDF') {
            ready.sort((a, b) => a.dl - b.dl || a.rel - b.rel || a.task - b.task);
            chosen = ready[0];
          } else {
            // RM: ready task with smallest period; within task, earliest deadline
            ready.sort((a, b) => tasks[a.task].T - tasks[b.task].T || a.dl - b.dl || a.task - b.task);
            chosen = ready[0];
          }
        }
        timeline.push(chosen ? chosen.task : -1);
        if (chosen) {
          chosen.rem -= 1;
          if (chosen.rem === 0) {
            chosen.done = t + 1;
            const resp = chosen.done - chosen.rel;
            if (resp > maxResp[chosen.task]) maxResp[chosen.task] = resp;
            doneCount[chosen.task]++;
            if (chosen.done > chosen.dl) misses.push({ task: chosen.task, rel: chosen.rel, dl: chosen.dl, done: chosen.done });
          }
        }
      }
      // Any job not finished within the horizon also counts as incomplete (should not happen if D <= T)
      jobs.forEach((j) => { if (j.rem > 0) misses.push({ task: j.task, rel: j.rel, dl: j.dl, done: null }); });
      return { timeline: timeline, misses: misses, maxResp: maxResp, doneCount: doneCount };
    }
    function ganttSvg(tasks, H, res, title) {
      const left = 92, top = 44, cell = Math.max(10, Math.min(38, Math.floor((790 - left) / H)));
      const rowH = 36, rowGap = 6;
      const W = Math.max(600, left + H * cell + 18), Hh = top + 3 * (rowH + rowGap) + 34;
      let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${title} Gantt chart">`;
      s += `<text x="14" y="22" class="dg-text" style="font-size:13px">${title}</text>`;
      // time ticks
      const tickEvery = H <= 16 ? 1 : (H <= 40 ? 2 : (H <= 80 ? 5 : 10));
      for (let t = 0; t <= H; t += tickEvery) {
        const x = left + t * cell;
        s += `<line x1="${x}" y1="${top - 8}" x2="${x}" y2="${Hh - 26}" class="dg-line-soft" stroke-dasharray="2 4" opacity=".7"/>`;
        s += `<text x="${x}" y="${top - 14}" text-anchor="middle" class="dg-mono-muted" style="font-size:9px">${t}</text>`;
      }
      tasks.forEach((tk, i) => {
        const y = top + i * (rowH + rowGap);
        s += `<text x="${left - 10}" y="${y + 20}" text-anchor="end" class="dg-text" style="font-size:11.5px">τ${i + 1} (T=${tk.T})</text>`;
        s += `<rect x="${left}" y="${y}" width="${H * cell}" height="${rowH}" rx="5" class="dg-box-soft" opacity=".55"/>`;
        for (let t = 0; t < H; t++) {
          if (res.timeline[t] === i) {
            s += `<rect x="${left + t * cell + 0.5}" y="${y + 2}" width="${cell - 1}" height="${rowH - 4}" rx="3" fill="${colors[i]}"/>`;
            if (cell >= 22) s += `<text x="${left + t * cell + cell / 2}" y="${y + 22}" text-anchor="middle" fill="#fff" style="font:700 10px JetBrains Mono, monospace">${names[i]}</text>`;
          }
        }
        res.misses.filter((m) => m.task === i).forEach((m) => {
          const x = left + m.dl * cell;
          s += `<line x1="${x}" y1="${y - 3}" x2="${x}" y2="${y + rowH + 3}" stroke="var(--red)" stroke-width="2"/>`;
          s += `<text x="${x}" y="${y + rowH + 14}" text-anchor="middle" fill="var(--red)" style="font:800 11px Manrope, sans-serif">✗ ${m.dl}</text>`;
        });
      });
      s += `<text x="${left}" y="${Hh - 6}" class="dg-sub" style="font-size:10px">time →  (one hyperperiod, H = ${H})</text></svg>`;
      return s;
    }
    function update() {
      const read = readTasks();
      const errBox = host.querySelector('#scError'), stats = host.querySelector('#scStats'), gantt = host.querySelector('#scGantt'), table = host.querySelector('#scTable');
      if (read.error) {
        errBox.innerHTML = `<p class="sim-error">${read.error}</p>`;
        stats.innerHTML = ''; gantt.innerHTML = ''; table.innerHTML = '';
        return;
      }
      const tasks = read.tasks;
      const H = tasks.reduce((a, tk) => lcm(a, tk.T), 1);
      const U = tasks.reduce((a, tk) => a + tk.C / tk.T, 0);
      const bound = 3 * (Math.pow(2, 1 / 3) - 1);
      const allD = tasks.every((tk) => tk.D === tk.T);
      const uPct = U * 100, bPct = bound * 100;
      let err = '';
      if (H > 160) {
        err = `<p class="sim-error">The hyperperiod is LCM(${tasks.map((t) => t.T).join(', ')}) = ${H} time units — too large to draw clearly. Use smaller or harmonic periods (for example 4, 8, 16 or 6, 12, 18).</p>`;
      }
      errBox.innerHTML = err;
      let statsHtml = stat('Utilisation U = ΣC/T', fmt(uPct, 2) + '%', U > 1 ? 'warn' : (U <= bound ? 'good' : 'accent'));
      statsHtml += stat('Liu–Layland bound (n=3)', fmt(bPct, 2) + '%', 'info');
      if (H > 160) {
        stats.innerHTML = statsHtml + stat('Exact test', 'Timeline not drawn', 'warn', true);
        gantt.innerHTML = ''; table.innerHTML = '';
        return;
      }
      const rm = simulate(tasks, H, 'RM'), edf = simulate(tasks, H, 'EDF');
      const rmPass = rm.misses.length === 0, edfPass = edf.misses.length === 0;
      statsHtml += stat('Rate Monotonic result', rmPass ? '✓ all deadlines met' : `✗ ${rm.misses.length} missed`, rmPass ? 'good' : 'warn');
      statsHtml += stat('EDF result', edfPass ? '✓ all deadlines met' : `✗ ${edf.misses.length} missed`, edfPass ? 'good' : 'warn');
      statsHtml += stat('Sufficient bound check', allD ? (U <= bound ? 'U ≤ U_LL → guaranteed schedulable by RM' : 'U > U_LL → inconclusive; exact timeline decides') : 'D ≠ T: Liu–Layland bound does not apply — use RTA', allD && U <= bound ? 'good' : 'accent', true);
      stats.innerHTML = statsHtml;
      gantt.innerHTML = `<div class="mini-title"><i style="background:${colors[0]}"></i>Rate Monotonic (static priority: τ1 &gt; τ2 &gt; τ3 because T1 &lt; T2 &lt; T3)</div>${ganttSvg(tasks, H, rm, 'Rate Monotonic')}<div class="mini-title" style="margin-top:12px"><i style="background:${colors[2]}"></i>Earliest Deadline First (dynamic priority)</div>${ganttSvg(tasks, H, edf, 'EDF')}`;
      let rows = '';
      tasks.forEach((tk, i) => {
        rows += `<tr><td><span class="task-dot" style="background:${colors[i]}"></span><b>τ${i + 1}</b></td><td>${tk.C}</td><td>${tk.T}</td><td>${tk.D}</td><td>${fmt(tk.C / tk.T * 100, 1)}%</td><td>${rmPass ? rm.maxResp[i] + ' (done)' : (rm.maxResp[i] || '—')}</td><td>${edfPass ? edf.maxResp[i] + ' (done)' : (edf.maxResp[i] || '—')}</td><td>${rm.misses.filter((m) => m.task === i).length} / ${edf.misses.filter((m) => m.task === i).length}</td></tr>`;
      });
      table.innerHTML = `<div class="table-wrap" style="margin:14px 0 0"><table class="data-table"><thead><tr><th>Task</th><th>C</th><th>T</th><th>D</th><th>C/T</th><th>RM max response</th><th>EDF max response</th><th>Misses RM / EDF</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    for (let i = 0; i < 3; i++) ['C', 'T', 'D'].forEach((k) => input(i, k).addEventListener('input', update));
    function setPreset(C, T, D) {
      for (let i = 0; i < 3; i++) { input(i, 'C').value = C[i]; input(i, 'T').value = T[i]; input(i, 'D').value = D[i]; }
      update();
    }
    host.querySelector('#scPresetClassic').addEventListener('click', () => setPreset([1, 2, 2], [4, 6, 12], [4, 6, 12]));
    host.querySelector('#scPresetTight').addEventListener('click', () => setPreset([2, 2, 2], [4, 6, 12], [4, 6, 12]));
    host.querySelector('#scPresetHarmonic').addEventListener('click', () => setPreset([3, 3, 3], [4, 8, 16], [4, 8, 16]));
    update();
  });

  /* =====================================================
     9. Round Robin timeline
     ===================================================== */
  define('sim-rr', {
    title: 'Round-Robin scheduler with context-switch overhead',
    blurb: 'Change the time quantum, overhead and task lengths. See the Gantt chart, completion times and how much CPU time the switches eat.',
    icon: '🔄'
  }, function (host) {
    const names = ['A', 'B', 'C'], colors = ['#3b6fe0', '#d99a2b', '#14a394'];
    host.innerHTML = shell('sim-rr', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Scheduler settings</h4>
          ${field('Time quantum Q', '<input id="rrQ" type="range" min="1" max="6" step="1" value="2">', 'rrQ', '2 units')}
          ${field('Context-switch overhead τ<sub>cs</sub> per switch', '<input id="rrCs" type="range" min="0" max="2" step="0.25" value="0.5">', 'rrCs', '0.5 units')}
          <table class="task-table" style="margin-top:8px" aria-label="Burst lengths">
            <thead><tr><th>Task</th><th>CPU burst C</th></tr></thead>
            <tbody>${names.map((n, i) => `<tr><td class="task-name"><span class="task-dot" style="background:${colors[i]}"></span>${n}</td><td><input id="rrC${i}" type="number" min="1" max="12" step="1" value="${[3, 2, 4][i]}" aria-label="${n} burst"></td></tr>`).join('')}</tbody>
          </table>
          <div id="rrMsg"></div>
        </div>
        <div class="sim-panel">
          <h4>Results (non-preemptive RR, ready queue A → B → C)</h4>
          <div class="sim-out">
            ${stat('Completion A / B / C', '<span id="rrComp">—</span>', 'accent', true)}
            ${stat('Makespan', '<span id="rrMakespan">—</span>')}
            ${stat('CPU efficiency', '<span id="rrEff">—</span>')}
            ${stat('Switch overhead', '<span id="rrOver">—</span>', '', true)}
            ${stat('Average turnaround', '<span id="rrAvg">—</span>', '', true)}
          </div>
          <div class="sim-kv" id="rrKv"></div>
        </div>
      </div>
      <div class="gantt-scroll" id="rrGantt"></div>
      <p class="sim-note"><b>Worst-case response-time approximation</b> for task i in non-preemptive RR: R<sub>i</sub> ≈ (K<sub>i</sub> − 1)(N·Q + N·τ<sub>cs</sub>) + Q + τ<sub>cs</sub>, where K<sub>i</sub> = ⌈C<sub>i</sub>/Q⌉ and N is the number of tasks. A tiny quantum improves fairness but burns CPU on switches; a huge quantum behaves like FCFS.</p>`);
    function update() {
      const Q = Number(host.querySelector('#rrQ').value), cs = Number(host.querySelector('#rrCs').value);
      const C = [0, 1, 2].map((i) => {
        const raw = Number(host.querySelector('#rrC' + i).value);
        return clamp(Math.round(raw || 1), 1, 12);
      });
      host.querySelector('#rrQ').previousElementSibling.querySelector('output').textContent = Q + ' unit' + (Q > 1 ? 's' : '');
      host.querySelector('#rrCs').previousElementSibling.querySelector('output').textContent = fmt(cs, 2) + ' units';
      const rem = C.slice(), queue = [0, 1, 2], comp = [null, null, null], segs = [];
      let t = 0, first = true, dispatches = 0, waiting = [0, 0, 0];
      let guard = 0;
      while (queue.length && guard++ < 1000) {
        const i = queue.shift();
        if (!first && cs > 0) { segs.push({ task: -1, start: t, end: t + cs }); t += cs; }
        first = false;
        const run = Math.min(Q, rem[i]);
        segs.push({ task: i, start: t, end: t + run });
        waiting[i] += t - (waiting[i] && false ? 0 : 0); // placeholder (not used)
        t += run; rem[i] -= run; dispatches++;
        if (rem[i] === 0) comp[i] = t; else queue.push(i);
      }
      const total = t, sumC = C.reduce((a, b) => a + b, 0);
      host.querySelector('#rrComp').textContent = comp.map((c) => fmt(c, 2)).join(' / ');
      host.querySelector('#rrMakespan').textContent = fmt(total, 2) + ' units';
      host.querySelector('#rrEff').textContent = fmt(sumC / total * 100, 1) + '%';
      host.querySelector('#rrOver').textContent = fmt((total - sumC) * 100 / total, 1) + '% of time';
      host.querySelector('#rrAvg').textContent = fmt(comp.reduce((a, b) => a + b, 0) / 3, 2) + ' units';
      const maxQ = Math.max(total, 1), left = 56, top = 32, barH = 42, W = Math.max(600, left + maxQ * 30 + 24), Hh = 128;
      const cell = (W - left - 24) / maxQ;
      let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Round robin Gantt chart">`;
      s += `<text x="14" y="20" class="dg-sub" style="font-size:11px">time →  (Q = ${Q}, τcs = ${fmt(cs, 2)})</text>`;
      s += `<rect x="${left}" y="${top}" width="${(W - left - 24)}" height="${barH}" rx="8" class="dg-box-soft" opacity=".5"/>`;
      segs.forEach((sg) => {
        const x = left + sg.start * cell, w = Math.max((sg.end - sg.start) * cell, 1.5);
        if (sg.task === -1) {
          s += `<rect x="${x}" y="${top}" width="${w}" height="${barH}" fill="var(--muted)" opacity=".45"/>`;
        } else {
          s += `<rect x="${x}" y="${top}" width="${Math.max(w - 1, 2)}" height="${barH}" rx="5" fill="${colors[sg.task]}"/>`;
          if (w >= 16) s += `<text x="${x + w / 2}" y="${top + 26}" text-anchor="middle" fill="#fff" style="font:800 12px Manrope, sans-serif">${names[sg.task]}</text>`;
        }
      });
      for (let x = 0; x <= Math.ceil(total); x++) {
        const px = left + x * cell;
        s += `<line x1="${px}" y1="${top + barH}" x2="${px}" y2="${top + barH + 5}" class="dg-line"/><text x="${px}" y="${top + barH + 20}" text-anchor="middle" class="dg-mono-muted" style="font-size:9px">${x}</text>`;
      }
      s += `<text x="${left}" y="${Hh - 8}" class="dg-sub" style="font-size:10px">Grey slots = context-switch overhead; coloured slots = CPU execution</text></svg>`;
      host.querySelector('#rrGantt').innerHTML = s + `<div class="sim-legend"><span><i style="background:${colors[0]}"></i>A</span><span><i style="background:${colors[1]}"></i>B</span><span><i style="background:${colors[2]}"></i>C</span><span><i style="background:var(--muted);opacity:.5"></i>context switch (${dispatches - 1} switches)</span></div>`;
      host.querySelector('#rrKv').innerHTML = `<div class="kv-row"><span>Dispatches / context switches</span><span>${dispatches} / ${dispatches - 1}</span></div><div class="kv-row"><span>Useful CPU work</span><span>${sumC} of ${fmt(total, 2)} units</span></div><div class="kv-row"><span>WCRT estimate (task A, K = ${Math.ceil(C[0] / Q)})</span><span>${fmt((Math.ceil(C[0] / Q) - 1) * (3 * Q + 3 * cs) + Q + cs, 2)} units</span></div>`;
      host.querySelector('#rrMsg').innerHTML = cs === 0 ? '<p class="sim-note">With zero overhead, RR is 100% efficient — but real context switches always cost something (register save/restore, cache effects).</p>' : `<p class="sim-note">Try Q = 1 and Q = 6 at the same overhead: watch efficiency fall as the quantum shrinks.</p>`;
    }
    ['rrQ', 'rrCs', 'rrC0', 'rrC1', 'rrC2'].forEach((id) => host.querySelector('#' + id).addEventListener('input', update));
    update();
  });

  /* =====================================================
     10. PIC ADC + PWM calculator
     ===================================================== */
  define('sim-pic', {
    title: 'PIC16F873 ADC & PWM calculator',
    blurb: 'Convert an analog voltage into a 10-bit ADC code, check T_AD timing, and set the CCP PWM frequency and duty from PR2 and prescalers.',
    icon: '🎛️'
  }, function (host) {
    host.innerHTML = shell('sim-pic', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>ADC channel</h4>
          <div class="sim-row">
            ${field('f<sub>OSC</sub> (MHz)', '<select id="picF"><option value="4">4 MHz</option><option value="8">8 MHz</option><option value="10">10 MHz</option><option value="16">16 MHz</option><option value="20" selected>20 MHz</option></select>', 'picF')}
            ${field('V<sub>REF</sub> (V)', '<input id="picVref" type="number" min="1" max="5.5" step="0.01" value="5">', 'picVref')}
          </div>
          ${field('Analog input V<sub>IN</sub> (V)', '<input id="picVin" type="range" min="0" max="5" step="0.01" value="1.5">', 'picVin', '1.50 V')}
          ${field('ADC clock ADCS1:0 (n / f<sub>OSC</sub>)', '<select id="picAdcPre"><option value="2">00 · F_OSC/2</option><option value="8">01 · F_OSC/8</option><option value="32" selected>10 · F_OSC/32</option><option value="rc">11 · F_RC (~4 µs)</option></select>', 'picAdcPre')}
        </div>
        <div class="sim-panel">
          <h4>CCP1 PWM output</h4>
          <div class="sim-row">
            ${field('PR2 value (0–255)', '<input id="picPr2" type="number" min="0" max="255" step="1" value="249">', 'picPr2')}
            ${field('Timer2 prescaler', '<select id="picT2Pre"><option value="1" selected>×1</option><option value="4">×4</option><option value="16">×16</option></select>', 'picT2Pre')}
          </div>
          ${field('Duty cycle wanted', '<input id="picDuty" type="range" min="0" max="100" step="1" value="40">', 'picDuty', '40%')}
          <p class="sim-note">The CCP module compares Timer2 with PR2 for the period and with CCPR1L:CCP1CON&lt;5:4&gt; for the high time.</p>
        </div>
      </div>
      <div class="sim-out" id="picStats" style="margin-top:12px"></div>
      <div id="picMsg"></div>
      <p class="sim-note"><b>Key formulas:</b> T<sub>CY</sub> = 4/f<sub>OSC</sub>; ADC code D = round(V<sub>IN</sub>/V<sub>REF</sub> × 1023); T<sub>AD</sub> = n / f<sub>OSC</sub> with n = 2, 8 or 32 (F<sub>OSC</sub>/2, /8, /32) or F<sub>RC</sub> ≈ 4 µs, and must be ≥ 1.6 µs; conversion ≈ 11 T<sub>AD</sub>; f<sub>PWM</sub> = f<sub>OSC</sub> / [4 × (PR2 + 1) × T2 prescaler]; duty counts = (CCPR1L:2 bits) out of 4 × (PR2 + 1).</p>`);
    function update() {
      const f = Number(host.querySelector('#picF').value), vref = Number(host.querySelector('#picVref').value), vin = Number(host.querySelector('#picVin').value);
      const adcSel = host.querySelector('#picAdcPre').value, pr2 = Number(host.querySelector('#picPr2').value), t2pre = Number(host.querySelector('#picT2Pre').value), dutyWanted = Number(host.querySelector('#picDuty').value);
      host.querySelector('#picVin').previousElementSibling.querySelector('output').textContent = fmt(vin, 2) + ' V';
      host.querySelector('#picDuty').previousElementSibling.querySelector('output').textContent = dutyWanted + '%';
      const tcy = 4 / f; // us
      const adcMsgs = [], pwmMsgs = [];
      let vrefSafe = vref;
      if (!(vref > 0.5)) { vrefSafe = 5; adcMsgs.push('V_REF must be above 0.5 V; using 5 V for the display.'); }
      let vinEff = clamp(vin, 0, vrefSafe);
      if (vin > vrefSafe) adcMsgs.push(`V_IN is above V_REF, so the ADC saturates at code 1023.`);
      const code = clamp(Math.round(vinEff / vrefSafe * 1023), 0, 1023);
      const lsbMv = vrefSafe / 1024 * 1000;
      const isRc = adcSel === 'rc', adcDiv = isRc ? 0 : Number(adcSel);
      const tadClock = isRc ? 'F_RC (≈ 4 µs)' : `F_OSC/${adcDiv} (n = ${adcDiv})`;
      const tad = isRc ? 4 : adcDiv / f; // f in MHz -> µs
      const tconv = 11 * tad;
      const ksps = tconv > 0 ? 1000 / tconv : 0;
      if (tad < 1.6) adcMsgs.push(`T_AD = ${fmt(tad, 3)} µs is below the 1.6 µs minimum (at 5 V) — pick a larger divider (F_OSC/32 or F_RC).`);
      if (tad > 6) adcMsgs.push(`T_AD = ${fmt(tad, 2)} µs is slow; conversion takes ${fmt(tconv, 1)} µs, limiting sample rate.`);
      let pr2Ok = Number.isInteger(pr2) && pr2 >= 0 && pr2 <= 255;
      if (!pr2Ok) { pwmMsgs.push('PR2 must be a whole number from 0 to 255.'); }
      const pr2Eff = pr2Ok ? pr2 : 124;
      const dutyCountsMax = 4 * (pr2Eff + 1);
      const pwmFreq = f * 1e6 / (4 * (pr2Eff + 1) * t2pre);
      const dutyCounts = clamp(Math.round(dutyWanted / 100 * dutyCountsMax), 0, dutyCountsMax - 1);
      const dutyActual = dutyCounts / dutyCountsMax * 100;
      const bits = Math.log2(dutyCountsMax);
      const pwmPerMs = 1000 / pwmFreq;
      const stats = [
        ['Instruction cycle T_CY', fmt(tcy, 3) + ' µs', `f_INST = ${fmt(f / 4, 2)} MIPS`],
        ['ADC output code (10-bit)', String(code), `0x${code.toString(16).toUpperCase().padStart(3, '0')} · ${fmt(code / 1023 * 100, 1)}% of full scale`],
        ['ADC resolution (1 LSB)', fmt(lsbMv, 2) + ' mV', `V_IN = ${fmt(vinEff, 2)} V vs V_REF = ${fmt(vrefSafe, 2)} V`],
        ['T_AD and conversion time', `${fmt(tad, 2)} µs · ${fmt(tconv, 2)} µs`, `${tadClock}; conversion ≈ 11 T_AD → up to ${fmt(ksps, 1)} kSPS (before adding ~2 µs acquisition)`],
        ['PWM frequency', fmt(pwmFreq, 1) + ' Hz', `period ${fmt(pwmPerMs, 3)} ms · ${fmt(bits, 2)}-bit duty range`],
        ['PWM duty (counts)', `${dutyCounts} / ${dutyCountsMax}`, `actual duty ≈ ${fmt(dutyActual, 1)}% · CCPR1L = ${dutyCounts >> 2}, low 2 bits = ${dutyCounts & 3}`]
      ];
      host.querySelector('#picStats').innerHTML = stats.map(([l, v, s]) => `<div class="stat-box"><span class="sb-label">${l}</span><span class="sb-value">${v}</span><span class="sb-label" style="margin-top:4px;letter-spacing:0;text-transform:none;font-weight:600">${s}</span></div>`).join('');
      const msgs = adcMsgs.concat(pwmMsgs);
      host.querySelector('#picMsg').innerHTML = msgs.length ? msgs.map((m) => `<p class="sim-error">${m}</p>`).join('') : '<p class="sim-ok">Timing and duty values look sane. Remember to add enough acquisition time for the sample-and-hold capacitor to charge.</p>';
    }
    ['picF', 'picVref', 'picVin', 'picAdcPre', 'picPr2', 'picT2Pre', 'picDuty'].forEach((id) => host.querySelector('#' + id).addEventListener('input', update));
    update();
  });

  /* =====================================================
     11. Pipeline / CPI calculator
     ===================================================== */
  define('sim-cpi', {
    title: 'Pipeline CPI, MIPS & execution-time calculator',
    blurb: 'Add stall cycles per instruction and choose a scalar or superscalar issue width. See CPI, IPC, cycles and execution time change.',
    icon: '🧮'
  }, function (host) {
    host.innerHTML = shell('sim-cpi', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Program &amp; pipeline</h4>
          ${field('Instruction count N', '<input id="cpiN" type="range" min="10" max="500" step="10" value="100">', 'cpiN', '100 instructions')}
          ${field('Issue width (instructions per cycle)', '<select id="cpiW"><option value="1" selected>1 · scalar pipeline</option><option value="2">2 · dual-issue superscalar</option><option value="4">4 · 4-way superscalar</option></select>', 'cpiW')}
          ${field('Stall cycles per instruction (hazards, memory, branches)', '<input id="cpiS" type="range" min="0" max="2" step="0.05" value="0.35">', 'cpiS', '0.35')}
          ${field('Clock frequency (MHz)', '<input id="cpiF" type="number" min="1" max="2000" step="1" value="100">', 'cpiF')}
        </div>
        <div class="sim-panel">
          <h4>Performance</h4>
          <div class="sim-out">
            ${stat('Effective CPI', '<span id="cpiOut">—</span>', 'accent', true)}
            ${stat('Total clock cycles', '<span id="cpiCycles">—</span>')}
            ${stat('Execution time', '<span id="cpiTime">—</span>')}
            ${stat('MIPS', '<span id="cpiMips">—</span>')}
            ${stat('IPC (instructions / cycle)', '<span id="cpiIpc">—</span>')}
            ${stat('Ideal CPI (no stalls)', '<span id="cpiIdeal">—</span>')}
            ${stat('Stall overhead', '<span id="cpiStall">—</span>', '', true)}
          </div>
          <div class="sim-kv" id="cpiKv"></div>
        </div>
      </div>
      <p class="sim-note"><b>Formulas:</b> T<sub>exec</sub> = N × CPI<sub>eff</sub> / f; CPI<sub>eff</sub> = 1/issue-width + stall cycles per instruction; IPC = 1 / CPI<sub>eff</sub>. For a scalar pipeline, 100 instructions + 35 stall cycles = 135 cycles → CPI = 1.35, and at 100 MHz the program takes 1.35 µs (about 74 MIPS).</p>`);
    function update() {
      const N = Number(host.querySelector('#cpiN').value), W = Number(host.querySelector('#cpiW').value), s = Number(host.querySelector('#cpiS').value), f = Number(host.querySelector('#cpiF').value);
      host.querySelector('#cpiN').previousElementSibling.querySelector('output').textContent = N + ' instructions';
      host.querySelector('#cpiS').previousElementSibling.querySelector('output').textContent = fmt(s, 2);
      const ideal = 1 / W, cpi = ideal + s, cycles = N * cpi;
      const fSafe = Math.max(f, 0.001);
      const timeUs = cycles / fSafe;
      const mips = fSafe / cpi;
      host.querySelector('#cpiOut').textContent = fmt(cpi, 3);
      host.querySelector('#cpiCycles').textContent = fmt(cycles, 1) + ' cycles';
      host.querySelector('#cpiTime').textContent = timeUs >= 1000 ? fmt(timeUs / 1000, 3) + ' ms' : fmt(timeUs, 3) + ' µs';
      host.querySelector('#cpiMips').textContent = fmt(mips, 2) + ' MIPS';
      host.querySelector('#cpiIpc').textContent = fmt(1 / cpi, 3);
      host.querySelector('#cpiIdeal').textContent = fmt(ideal, 3);
      host.querySelector('#cpiStall').textContent = fmt(s / cpi * 100, 1) + '% of cycles';
      host.querySelector('#cpiKv').innerHTML = `
        <div class="kv-row"><span>Ideal cycles (no hazards)</span><span>${fmt(N * ideal, 1)} cycles</span></div>
        <div class="kv-row"><span>Stall cycles added</span><span>${fmt(N * s, 1)} cycles</span></div>
        <div class="kv-row"><span>Cycles per instruction</span><span>${fmt(ideal, 3)} ideal + ${fmt(s, 2)} stall = ${fmt(cpi, 3)}</span></div>
        <div class="kv-row"><span>Time per instruction</span><span>${fmt(cpi / fSafe * 1000, 3)} ns at ${fmt(fSafe, 0)} MHz</span></div>`;
    }
    ['cpiN', 'cpiW', 'cpiS', 'cpiF'].forEach((id) => host.querySelector('#' + id).addEventListener('input', update));
    update();
  });

  /* =====================================================
     12. CMOS dynamic power calculator
     ===================================================== */
  define('sim-power', {
    title: 'CMOS dynamic power & energy calculator',
    blurb: 'Change capacitance, supply voltage, clock and activity factor. See why voltage has a squared effect on dynamic power.',
    icon: '🔋'
  }, function (host) {
    host.innerHTML = shell('sim-power', `
      <div class="sim-grid">
        <div class="sim-panel">
          <h4>Operating point</h4>
          ${field('Switched capacitance C', '<input id="pwC" type="range" min="1" max="100" step="1" value="10">', 'pwC', '10 nF')}
          ${field('Supply voltage V<sub>DD</sub>', '<input id="pwV" type="range" min="1.8" max="5" step="0.1" value="3.3">', 'pwV', '3.3 V')}
          ${field('Clock frequency f', '<input id="pwF" type="range" min="1" max="200" step="1" value="50">', 'pwF', '50 MHz')}
          ${field('Activity factor α (fraction of cycles a node switches)', '<input id="pwA" type="range" min="0.05" max="1" step="0.05" value="0.2">', 'pwA', '0.20')}
          ${field('Leakage current (approx.)', '<input id="pwL" type="number" min="0" max="500" step="0.5" value="2">', 'pwL')}
        </div>
        <div class="sim-panel">
          <h4>Power budget</h4>
          <div class="sim-out">
            ${stat('Dynamic power P<sub>dyn</sub>', '<span id="pwDyn">—</span>', 'accent', true)}
            ${stat('Static leakage power', '<span id="pwLeakP">—</span>')}
            ${stat('Total power', '<span id="pwTotal">—</span>')}
            ${stat('Energy per clock cycle', '<span id="pwEnergy">—</span>')}
            ${stat('Energy per second', '<span id="pwSec">—</span>')}
          </div>
          <div class="sim-kv" id="pwKv"></div>
        </div>
      </div>
      <p class="sim-note"><b>Formula:</b> P<sub>dyn</sub> = α · C · V<sub>DD</sub>² · f. With C = 10 nF, V = 3.3 V, f = 50 MHz and α = 0.2, P<sub>dyn</sub> ≈ 1.09 W. Halving V<sub>DD</sub> cuts dynamic power to one quarter; lowering f helps linearly. That is why processor selection cares about supply voltage, low-power modes and clock gating.</p>`);
    function update() {
      const C = Number(host.querySelector('#pwC').value) * 1e-9, V = Number(host.querySelector('#pwV').value), f = Number(host.querySelector('#pwF').value) * 1e6, a = Number(host.querySelector('#pwA').value), il = Number(host.querySelector('#pwL').value);
      host.querySelector('#pwC').previousElementSibling.querySelector('output').textContent = fmt(C * 1e9, 0) + ' nF';
      host.querySelector('#pwV').previousElementSibling.querySelector('output').textContent = fmt(V, 1) + ' V';
      host.querySelector('#pwF').previousElementSibling.querySelector('output').textContent = fmt(f / 1e6, 0) + ' MHz';
      host.querySelector('#pwA').previousElementSibling.querySelector('output').textContent = fmt(a, 2);
      const pdyn = a * C * V * V * f, pleak = V * Math.max(il, 0) / 1000, ptotal = pdyn + pleak;
      const energyCycle = pdyn / f * 1e9; // nJ
      host.querySelector('#pwDyn').textContent = fmtSmart(pdyn * 1000, 3) + ' mW';
      host.querySelector('#pwLeakP').textContent = fmtSmart(pleak * 1000, 3) + ' mW';
      host.querySelector('#pwTotal').textContent = fmtSmart(ptotal * 1000, 3) + ' mW';
      host.querySelector('#pwEnergy').textContent = fmtSmart(energyCycle, 3) + ' nJ';
      host.querySelector('#pwSec').textContent = fmtSmart(pdyn, 3) + ' J/s';
      host.querySelector('#pwKv').innerHTML = `
        <div class="kv-row"><span>Dynamic power as % of total</span><span>${fmt(pdyn / Math.max(ptotal, 1e-15) * 100, 1)}%</span></div>
        <div class="kv-row"><span>What if V drops by 10%?</span><span>P<sub>dyn</sub> → ${fmtSmart(pdyn * 0.81 * 1000, 3)} mW (−19%)</span></div>
        <div class="kv-row"><span>What if f doubles?</span><span>P<sub>dyn</sub> → ${fmtSmart(pdyn * 2 * 1000, 3)} mW</span></div>`;
    }
    ['pwC', 'pwV', 'pwF', 'pwA', 'pwL'].forEach((id) => host.querySelector('#' + id).addEventListener('input', update));
    update();
  });
})();
