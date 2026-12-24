/* =========================================================
   Embedded Study Hub — original SVG diagrams
   Every function returns a complete inline <svg>.
   ========================================================= */
(function () {
  'use strict';
  const D = {};
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label || 'Concept diagram')}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
  const rect = (x, y, w, h, cls = 'dg-box', rx = 12, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}" ${extra}/>`;
  const txt = (x, y, str, cls = 'dg-text', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}" ${extra}>${str}</text>`;
  const box = (x, y, w, h, l1, l2 = '', cls = 'dg-box', opts = {}) => {
    const { rx = 12, cls1 = 'dg-text', cls2 = 'dg-sub', fs1 = '' } = opts;
    const c1 = cls1 === 'dg-text-light' ? 'dg-text-light' : cls1;
    const c2 = cls2 === 'dg-sub-light' ? 'dg-sub-light' : cls2;
    const st1 = fs1 ? ` style="font-size:${fs1}px"` : '';
    if (!l2) return rect(x, y, w, h, cls, rx) + txt(x + w / 2, y + h / 2 + 4.5, l1, c1, 'middle', st1);
    return rect(x, y, w, h, cls, rx) + txt(x + w / 2, y + h / 2 - 3, l1, c1, 'middle', st1) + txt(x + w / 2, y + h / 2 + 13, l2, c2);
  };
  const navyBox = (x, y, w, h, lines, cls = 'dg-box-navy') => {
    let out = rect(x, y, w, h, cls, 14);
    lines.forEach((l, i) => {
      const yy = y + (i === 0 ? 24 : 24 + i * 20);
      out += txt(x + w / 2, yy, l, i === 0 ? 'dg-text-light' : 'dg-sub-light');
    });
    return out;
  };
  const arr = (x1, y1, x2, y2, cls = 'dg-line dg-arrow') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
  const path = (d, cls = 'dg-line', extra = '') => `<path d="${d}" class="${cls}" ${extra}/>`;
  const line = (x1, y1, x2, y2, cls = 'dg-line', extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" ${extra}/>`;
  const circle = (cx, cy, r, cls = 'dg-box', extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}" ${extra}/>`;
  const tag = (x, y, str, cls = 'dg-mono-muted', anchor = 'start') => txt(x, y, str, cls, anchor);

  /* 1 ─ General embedded system block diagram */
  D['emb-block'] = () => svg(820, 370, `
    ${tag(24, 30, 'INPUT SIDE')}${tag(796, 30, 'OUTPUT SIDE', 'dg-mono-muted', 'end')}
    ${box(24, 62, 132, 56, 'Sensors', 'temperature, IR, switch', 'dg-box-teal')}
    ${box(24, 150, 132, 54, 'Signal conditioning', 'filter · amplify', 'dg-box')}
    ${box(24, 236, 132, 54, 'ADC', 'analog → digital', 'dg-box-accent')}
    ${arr(90, 118, 90, 150)}${arr(90, 204, 90, 236)}${path('M156 263 H230 V150 H300', 'dg-line dg-arrow')}
    ${navyBox(300, 92, 220, 158, ['MICROCONTROLLER / PROCESSOR', 'CPU + control unit', 'RAM + ROM / Flash', 'Timers · Interrupts · I/O ports'])}
    ${path('M520 128 H585 V90 H644', 'dg-line dg-arrow')}
    ${box(650, 62, 142, 56, 'DAC', 'digital → analog', 'dg-box-accent')}
    ${box(650, 150, 142, 54, 'Driver / amplifier', 'relays, H-bridge', 'dg-box')}
    ${box(650, 236, 142, 54, 'Actuators', 'motor, heater, display', 'dg-box-teal')}
    ${arr(721, 118, 721, 150)}${arr(721, 204, 721, 236)}
    ${box(300, 18, 100, 46, 'Power supply', '', 'dg-box-soft')}${box(410, 18, 100, 46, 'Clock', '', 'dg-box-soft')}${box(520, 18, 100, 46, 'Reset', '', 'dg-box-soft')}
    ${arr(350, 64, 350, 92)}${arr(460, 64, 460, 92)}${arr(570, 64, 570, 92)}
    ${box(232, 292, 160, 52, 'Timers & Watchdog', 'time base · recovery', 'dg-box-gold')}
    ${box(424, 292, 164, 52, 'Serial / network I/O', 'UART · SPI · I²C · CAN', 'dg-box-blue')}
    ${arr(322, 292, 322, 250)}${arr(506, 292, 506, 250)}
    ${txt(410, 364, 'Sensor → condition → digitise → process → actuate. Everything is glued together by firmware.', 'dg-sub')}
  `, 'Embedded system block diagram');

  /* 2 ─ Design flow / EDLC */
  D['design-flow'] = () => svg(820, 310, `
    ${box(24, 38, 232, 68, '1 · Requirements', 'what must it do? constraints', 'dg-box-teal')}
    ${box(294, 38, 232, 68, '2 · Specification', 'measurable timing, power, cost', 'dg-box')}
    ${box(564, 38, 232, 68, '3 · HW / SW partition', 'what is hardware, what is code?', 'dg-box')}
    ${arr(256, 72, 294, 72)}${arr(526, 72, 564, 72)}
    ${box(564, 154, 232, 76, '4 · Co-design & build', 'hardware schematic + firmware', 'dg-box-accent')}
    ${box(294, 154, 232, 76, '5 · Integration & test', 'against every requirement', 'dg-box-gold')}
    ${box(24, 154, 232, 76, '6 · Release & maintain', 'bug fixes, updates, variants', 'dg-box-teal')}
    ${arr(680, 106, 680, 154)}${arr(564, 192, 526, 192)}${arr(294, 192, 256, 192)}
    ${path('M120 154 H8 V72 H24', 'dg-line-accent dg-arrow-accent')}
    ${txt(60, 122, 'feedback', 'dg-sub')}
    ${tag(566, 252, 'Iterative: a failed test can send you back to specification or partitioning.')}
    ${tag(566, 270, 'Prototype → pilot → production; keep a requirements trace throughout.')}
  `, 'Embedded design life cycle flow');

  /* 3 ─ Build process */
  D['build-process'] = () => svg(820, 320, `
    ${box(20, 46, 142, 68, 'Source files', '.c, .h, startup.s', 'dg-box-teal')}
    ${box(179, 46, 142, 68, 'Preprocessor', 'expand #include, #define', 'dg-box')}
    ${box(338, 46, 142, 68, 'Compiler', 'C → assembly .s', 'dg-box')}
    ${box(497, 46, 142, 68, 'Assembler', 'assembly → object .o', 'dg-box')}
    ${box(656, 46, 142, 68, 'Objects + libraries', '.o, .a / .lib', 'dg-box-soft')}
    ${arr(162, 80, 179, 80)}${arr(321, 80, 338, 80)}${arr(480, 80, 497, 80)}${arr(639, 80, 656, 80)}
    ${arr(727, 114, 727, 156)}
    ${box(656, 156, 142, 78, 'Linker + locator', 'uses linker script →', 'dg-box-accent')}
    ${txt(727, 223, 'resolves addresses', 'dg-sub')}
    ${arr(656, 193, 626, 193)}${txt(641, 181, '.hex / .elf', 'dg-mono-muted', 'middle')}
    ${box(484, 164, 142, 58, 'Programmer / loader', 'flash or debug probe', 'dg-box')}
    ${arr(484, 193, 452, 193)}
    ${box(274, 164, 178, 58, 'Target flash / ROM', 'the ROM image', 'dg-box-teal')}
    ${box(274, 254, 178, 46, 'Debugger / ICE / JTAG', 'run, break, inspect', 'dg-box-soft')}
    ${arr(363, 254, 363, 222, 'dg-line-soft dg-arrow')}
    ${txt(550, 292, 'Output of each stage feeds the next; the .map file shows where every symbol landed in memory.', 'dg-sub')}
  `, 'Embedded firmware build process');

  /* 4 ─ Von Neumann vs Harvard */
  D['vn-harvard'] = () => svg(820, 330, `
    ${line(410, 24, 410, 280, 'dg-line-soft')}
    ${txt(205, 34, 'Von Neumann — one memory, one bus', 'dg-text', 'middle')}
    ${txt(615, 34, 'Harvard — separate code & data paths', 'dg-text', 'middle')}
    ${box(140, 58, 130, 58, 'CPU', 'control + ALU', 'dg-box-blue')}
    ${box(152, 150, 106, 38, 'System bus', '', 'dg-box-accent', { rx: 10, fs1: '11.5px' })}
    ${box(118, 226, 174, 62, 'Unified memory', 'instructions + data', 'dg-box-teal')}
    ${arr(185, 116, 185, 150)}${arr(225, 116, 225, 150)}${arr(185, 188, 185, 226)}${arr(225, 188, 225, 226)}
    ${tag(66, 142, 'fetch')}${tag(268, 142, 'data')}
    ${box(550, 58, 130, 58, 'CPU', 'control + ALU', 'dg-box-blue')}
    ${box(442, 226, 134, 62, 'Instruction memory', 'Flash / ROM', 'dg-box-teal')}
    ${box(664, 226, 134, 62, 'Data memory', 'RAM / registers', 'dg-box-gold')}
    ${path('M575 116 V150 H509 V226', 'dg-line dg-arrow')}${path('M655 116 V150 H731 V226', 'dg-line dg-arrow')}
    ${tag(505, 142, 'instruction bus', 'dg-mono-muted', 'end')}${tag(746, 142, 'data bus')}
    ${txt(205, 314, 'Fetch and data access share one path', 'dg-sub')}
    ${txt(615, 314, 'Fetch and data access can overlap → pipelines', 'dg-sub')}
  `, 'Von Neumann versus Harvard architecture');

  /* 5 ─ 8051 architecture */
  D['8051-arch'] = () => svg(820, 430, `
    ${box(24, 68, 204, 78, 'Program Memory', '4 KB ROM / Flash · code space', 'dg-box-teal')}
    ${box(592, 68, 204, 78, 'Data Memory', '128 B RAM + 128 B SFRs', 'dg-box-blue')}
    ${navyBox(272, 62, 278, 178, ['8051 CPU CORE', 'ALU + ACC + B register', 'PSW · SP · DPTR · PC', 'Oscillator & timing control', 'Instruction register / decoder', 'Boolean (bit) processor'])}
    ${arr(228, 108, 272, 108)}${arr(592, 108, 550, 108)}
    ${tag(236, 100, '8-bit', 'dg-mono-muted', 'end')}${tag(586, 100, '8-bit', 'dg-mono-muted', 'start')}
    ${rect(38, 270, 744, 10, 'dg-box-accent', 5)}
    ${path('M125 196 V264', 'dg-line dg-arrow')}${path('M695 196 V264', 'dg-line dg-arrow')}${path('M411 240 V264', 'dg-line')}
    ${box(24, 308, 164, 76, 'Timers T0 / T1', '16-bit timer / counter', 'dg-box-gold')}
    ${box(202, 308, 150, 76, 'Serial port', 'full-duplex UART', 'dg-box-blue')}
    ${box(366, 308, 170, 76, 'Interrupt controller', '5 sources · 2 priorities', 'dg-box')}
    ${box(550, 308, 246, 76, 'I/O Ports P0 · P1 · P2 · P3', '32 pins · bit-addressable', 'dg-box-teal')}
    ${arr(106, 272, 106, 308)}${arr(277, 272, 277, 308)}${arr(451, 272, 451, 308)}${arr(673, 272, 673, 308)}
    ${txt(410, 420, 'Code and data live in different address spaces (Harvard-style), while SFRs make peripherals look like memory.', 'dg-sub')}
  `, '8051 microcontroller architecture');

  /* 6 ─ Memory hierarchy / cache */
  D['cache-hierarchy'] = () => {
    const tiers = [
      [260, 40, 300, 40, 'Registers', 'fastest · <1 ns · tens of bytes', 'dg-box-accent'],
      [220, 88, 380, 42, 'L1 cache', '~1–3 ns · KBs · split I-cache / D-cache', 'dg-box-gold'],
      [180, 138, 460, 42, 'L2 / L3 cache', '~5–20 ns · MBs · shared or per-core', 'dg-box-blue'],
      [140, 188, 540, 42, 'Main memory (DRAM)', '~50–100 ns · GBs · needs refresh', 'dg-box-teal'],
      [100, 238, 620, 42, 'Flash / ROM / SD card', 'µs–ms · non-volatile · keeps code when power is off', 'dg-box-soft']
    ];
    let inner = txt(410, 20, 'CPU', 'dg-text');
    tiers.forEach(([x, y, w, h, a, b, c]) => { inner += box(x, y, w, h, a, b, c, { rx: 10, fs1: '12.5px' }); });
    inner += txt(34, 66, '↑ speed', 'dg-sub', 'start') + txt(34, 84, '↑ cost / byte', 'dg-sub', 'start');
    inner += txt(786, 244, '↓ larger', 'dg-sub', 'end') + txt(786, 262, '↓ slower', 'dg-sub', 'end');
    inner += txt(410, 308, 'Average access time:  AMAT = T_L1 + m1 × (T_L2 + m2 × T_RAM)', 'dg-mono');
    return svg(820, 326, inner, 'Memory hierarchy and cache');
  };

  /* 7 ─ Instruction pipeline */
  D['pipeline'] = () => {
    const stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];
    const classes = ['dg-box-accent', 'dg-box-gold', 'dg-box-teal', 'dg-box-blue', 'dg-box-soft'];
    let inner = '';
    for (let c = 1; c <= 10; c++) inner += txt(140 + (c - 1) * 62 + 31, 46, 'C' + c, 'dg-mono-muted');
    for (let i = 0; i < 5; i++) {
      inner += txt(124, 76 + i * 46 + 22, 'I' + (i + 1), 'dg-mono', 'end');
      for (let c = 0; c < 10; c++) inner += rect(140 + c * 62, 64 + i * 46, 58, 34, 'dg-box-soft', 8);
      for (let s = 0; s < 5; s++) {
        const col = i + s;
        inner += rect(140 + col * 62, 64 + i * 46, 58, 34, classes[s], 8) + txt(140 + col * 62 + 29, 64 + i * 46 + 22, stages[s], 'dg-text', 'middle', 'style="font-size:11px;font-weight:800"');
      }
    }
    inner += `<rect x="140" y="64" width="58" height="34" rx="8" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 3"/>`;
    inner += txt(410, 330, 'Ideal 5-stage pipeline: after the fill, one instruction completes every clock → CPI ≈ 1. A hazard inserts a bubble (stall).', 'dg-sub');
    inner += txt(410, 350, 'Speedup over non-pipelined execution approaches the number of stages, limited by hazards and unbalanced stage delays.', 'dg-sub');
    return svg(820, 364, inner, 'Five-stage instruction pipeline timing');
  };

  /* 8 ─ Serial vs parallel */
  D['serial-parallel'] = () => {
    let inner = line(410, 26, 410, 252, 'dg-line-soft');
    inner += txt(205, 32, 'Parallel I/O — 8 bits at once', 'dg-text');
    inner += box(34, 96, 70, 96, 'TX', '', 'dg-box-blue', { fs1: '14px' }) + box(302, 96, 70, 96, 'RX', '', 'dg-box-teal', { fs1: '14px' });
    for (let i = 0; i < 8; i++) {
      const y = 108 + i * 11;
      inner += arr(104, y, 302, y, 'dg-line dg-arrow-teal');
      inner += tag(150, y - 3, 'D' + i, 'dg-mono-muted');
    }
    inner += txt(205, 222, '8 data wires + control/strobe', 'dg-sub') + txt(205, 240, 'Fast, simple timing — more pins, short distance', 'dg-sub');
    inner += txt(615, 32, 'Serial I/O — one bit after another', 'dg-text');
    inner += box(436, 96, 70, 72, 'TX', '', 'dg-box-blue', { fs1: '14px' }) + box(700, 96, 70, 72, 'RX', '', 'dg-box-teal', { fs1: '14px' });
    inner += arr(506, 132, 700, 132, 'dg-line dg-arrow');
    const serialBits = ['1', '0', '1', '1', '0', '0', '1', '0'];
    serialBits.forEach((b, i) => {
      const x = 506 + i * 24;
      inner += rect(x, 164, 24, 26, b === '1' ? 'dg-box-accent' : 'dg-box-soft', 4) + txt(x + 12, 182, b, 'dg-mono', 'middle');
    });
    inner += txt(602, 210, 'time →', 'dg-sub');
    inner += txt(615, 238, 'One data wire (+ ground); extra protocol bits', 'dg-sub') + txt(615, 256, 'Slower per byte — fewer pins, longer distance', 'dg-sub');
    inner += txt(410, 292, 'Serial wins for distance and pin count; parallel wins for raw short-range bandwidth.', 'dg-sub');
    return svg(820, 306, inner, 'Parallel versus serial input output');
  };

  /* 9 ─ UART frame */
  D['uart-frame'] = () => {
    const levels = [1, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1];
    const labels = ['Idle', 'START', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'STOP'];
    const x0 = 48, cw = 64, yH = 96, yL = 188;
    let d = `M${x0} ${yH}`;
    levels.forEach((lv, i) => {
      const xa = x0 + i * cw, xb = xa + cw, y = lv ? yH : yL;
      d += ` H${xa} V${y} H${xb}`;
    });
    let inner = txt(20, 46, 'Logic level', 'dg-sub', 'start') + txt(410, 28, 'UART / asynchronous serial frame — 8N1 (idle line is HIGH)', 'dg-text');
    inner += path(d, 'dg-line-accent', 'stroke-width="2.6"');
    levels.forEach((lv, i) => {
      const xa = x0 + i * cw;
      inner += line(xa, 70, xa, 222, 'dg-line-soft', 'stroke-dasharray="3 5"');
      inner += txt(xa + cw / 2, 62, lv, 'dg-mono');
      const col = i === 1 ? 'var(--accent-ink)' : (i >= 2 && i <= 9 ? 'var(--ink)' : 'var(--muted)');
      inner += `<text x="${xa + cw / 2}" y="244" text-anchor="middle" class="dg-text" style="font-size:11.5px;fill:${col}">${labels[i]}</text>`;
    });
    const xb = x0 + 10 * cw;
    inner += arr(x0 + 2 * cw, 270, x0 + 10 * cw, 270, 'dg-line-teal dg-arrow-teal');
    inner += txt(x0 + 6 * cw, 290, '8 data bits (LSB first, D0 → D7) — optional parity bit would sit before STOP', 'dg-sub');
    inner += txt(410, 314, 'Frame time = (1 start + 8 data + optional parity + 1 stop) × T_bit,  where T_bit = 1 / baud rate.', 'dg-sub');
    return svg(820, 330, inner, 'UART frame waveform');
  };

  /* 10 ─ Timers, watchdog, RTC */
  D['timer-wdt'] = () => {
    let inner = txt(24, 24, 'TIMER / COUNTER — the hardware stopwatch of the MCU', 'dg-text', 'start');
    const y = 48, h = 58;
    inner += box(24, y, 122, h, 'Clock / event', 'internal or pin', 'dg-box') + box(174, y, 120, h, 'Prescaler ÷N', 'divide by N', 'dg-box-soft') + box(322, y, 132, h, 'TCNT counter', '8 or 16 bits', 'dg-box-accent') + box(482, y, 142, h, 'Overflow / compare', 'reach max or match', 'dg-box-gold') + box(652, y, 144, h, 'Interrupt / PWM', 'flag, toggle, capture', 'dg-box-teal');
    [[146, 174], [294, 322], [454, 482], [624, 652]].forEach(([a, b]) => { inner += arr(a, y + h / 2, b, y + h / 2); });
    inner += txt(410, 132, 't_overflow = (2ⁿ − reload) × prescaler / f_clk        counter mode counts external pulses on a pin', 'dg-sub');
    inner += box(24, 164, 380, 136, '', '', 'dg-box-gold', { rx: 14 }) + txt(40, 190, 'WATCHDOG TIMER (WDT) — recovers from a hang', 'dg-text', 'start');
    inner += box(40, 208, 92, 44, 'RC osc.', 'independent', 'dg-box', { fs1: '11px' }) + box(152, 208, 96, 44, 'WDT counter', 'counts down', 'dg-box', { fs1: '11px' }) + box(270, 208, 118, 44, 'Timeout → reset', 'or NMI / interrupt', 'dg-box-accent', { fs1: '11px' });
    inner += arr(132, 230, 152, 230) + arr(248, 230, 270, 230);
    inner += path('M330 252 V286 H200 V252', 'dg-line-accent dg-arrow-accent') + txt(258, 282, 'Kick / CLRWDT before timeout', 'dg-sub');
    inner += box(424, 164, 372, 136, '', '', 'dg-box-teal', { rx: 14 }) + txt(440, 190, 'REAL-TIME CLOCK (RTC) — wall-clock time', 'dg-text', 'start');
    inner += box(440, 208, 102, 44, '32.768 kHz', 'watch crystal', 'dg-box', { fs1: '11px' }) + box(562, 208, 98, 44, '÷ 2¹⁵', 'gives 1 Hz', 'dg-box', { fs1: '11px' }) + box(680, 208, 100, 44, 'Calendar', 'sec…year, alarms', 'dg-box', { fs1: '11px' });
    inner += arr(542, 230, 562, 230) + arr(660, 230, 680, 230);
    inner += txt(610, 282, 'Battery-backed; alarm interrupt can wake the MCU from sleep', 'dg-sub');
    inner += txt(410, 318, 'Timer = scheduled ticks. Watchdog = safety net for liveness. RTC = absolute time and wake-up.', 'dg-sub');
    return svg(820, 334, inner, 'Timer, watchdog and real-time clock blocks');
  };

  /* 11 ─ I2C waveform */
  D['i2c-frame'] = () => {
    const addr = 0x50; // 1010000
    const rw = 0;     // write
    const data = 0xA5; // 10100101
    const bits = [];
    for (let i = 6; i >= 0; i--) bits.push({ v: (addr >> i) & 1, lab: 'A' + i });
    bits.push({ v: rw, lab: 'R/W' });
    bits.push({ v: 0, lab: 'ACK' });
    for (let i = 7; i >= 0; i--) bits.push({ v: (data >> i) & 1, lab: 'D' + i });
    bits.push({ v: 0, lab: 'ACK' });
    const x0 = 108, cw = 42, ySH = 80, ySL = 126, yDH = 188, yDL = 234;
    const n = bits.length, xEnd = x0 + n * cw;
    // SCL
    let scl = `M20 ${ySH} H${x0} V${ySL} H${x0 + 8} V${ySH}`;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * cw;
      scl += ` H${a + 8} V${ySL} H${a + 34} V${ySH} H${a + cw}`;
      if (i < n - 1) scl += ` V${ySL} H${a + cw + 8} V${ySH}`;
    }
    // after loop the last segment is at xEnd with SCL high; bring low then high for STOP
    scl += ` H${xEnd + 6} V${ySL} H${xEnd + 22} V${ySH} H${xEnd + 72}`;
    // SDA: idle high, START while SCL high, bits, STOP
    let sda = `M20 ${yDH} H62`;
    let prev = 1;
    sda += ` V${yDL} H${x0}`; // START: falls at x=62 while SCL high
    bits.forEach((b, i) => { const a = x0 + i * cw; if (b.v !== prev) { sda += ` V${b.v ? yDH : yDL}`; prev = b.v; } sda += ` H${a + cw}`; });
    // STOP: SDA rises while SCL is high (after xEnd+22)
    if (prev !== 0) sda += ` V${yDL}`;
    sda += ` H${xEnd + 22} V${yDH} H${xEnd + 72}`;

    let inner = txt(500, 26, 'I²C transaction: START → address + R/W → ACK → data byte → ACK → STOP', 'dg-text');
    inner += txt(22, ySH - 10, 'SCL', 'dg-mono', 'start') + txt(22, yDH - 10, 'SDA', 'dg-mono', 'start');
    inner += path(scl, 'dg-line-teal', 'stroke-width="2.4"') + path(sda, 'dg-line-accent', 'stroke-width="2.4"');
    inner += rect(62, yDH - 6, 8, 70, 'none', 0, 'fill="var(--accent)" opacity=".18"');
    inner += rect(xEnd + 22, yDH - 6, 8, 70, 'none', 0, 'fill="var(--teal)" opacity=".2"');
    inner += txt(66, 270, 'START', 'dg-text', 'middle', 'style="font-size:11px"') + txt(64, 286, 'SDA falls while SCL high', 'dg-sub', 'middle');
    inner += txt(xEnd + 30, 270, 'STOP', 'dg-text', 'middle', 'style="font-size:11px"') + txt(xEnd + 30, 286, 'SDA rises while SCL high', 'dg-sub', 'middle');
    bits.forEach((b, i) => {
      const a = x0 + i * cw;
      inner += txt(a + cw / 2, 258, b.lab, 'dg-mono', 'middle', 'style="font-size:9.5px"');
      inner += txt(a + cw / 2, 274, String(b.v), 'dg-mono-muted', 'middle', 'style="font-size:9px"');
    });
    // Group brackets
    inner += path(`M${x0} 58 V50 H${x0 + 9 * cw} V58`, 'dg-line') + txt(x0 + 4.5 * cw, 44, 'Address byte: 7-bit address + R/W (0 = write, 1 = read)', 'dg-sub');
    inner += path(`M${x0 + 9 * cw} 58 V50 H${x0 + 18 * cw} V58`, 'dg-line') + txt(x0 + 13.5 * cw, 44, 'Data byte (8 bits)', 'dg-sub');
    inner += txt(500, 310, 'Open-drain + pull-ups: a device only pulls LOW; releasing the line lets it float HIGH (wired-AND). ACK = receiver pulls SDA low on the 9th clock.', 'dg-sub');
    return svg(1000, 326, inner, 'I2C frame waveform');
  };

  /* 12 ─ SPI */
  D['spi-frame'] = () => {
    let inner = box(40, 36, 150, 96, 'Master', 'generates SCLK, selects slave', 'dg-box-teal') + box(630, 36, 150, 96, 'Slave', 'only drives MISO when selected', 'dg-box-blue');
    const ys = [54, 78, 102, 126];
    const names = ['CS (active low)', 'SCLK', 'MOSI', 'MISO'];
    ys.forEach((y, i) => {
      if (i === 3) inner += arr(630, y, 190, y, 'dg-line dg-arrow-accent');
      else inner += arr(190, y, 630, y, 'dg-line dg-arrow');
      inner += txt(410, y - 5, names[i], 'dg-mono', 'middle', 'style="font-size:10px"');
    });
    inner += txt(410, 160, 'One master clock shifts one bit out and one bit in on every clock edge — full duplex.', 'dg-sub');
    // Simple clock pulses
    let sclk = `M230 204 H250 V186 H272 V204 H294 V186 H316 V204 H338 V186 H360 V204 H382 V186 H404 V204 H426 V186 H448 V204 H470 V186 H492 V204 H514 V186 H536 V204 H570`;
    inner += txt(104, 200, 'SCLK (8 pulses)', 'dg-mono', 'start', 'style="font-size:10px"') + path(sclk, 'dg-line-teal', 'stroke-width="2.2"');
    const mosiBits = [1, 0, 1, 1, 0, 0, 1, 0];
    mosiBits.forEach((b, i) => {
      const x = 250 + i * 36;
      inner += rect(x, 226, 36, 24, b ? 'dg-box-accent' : 'dg-box-soft', 4) + txt(x + 18, 243, 'D' + (7 - i), 'dg-mono', 'middle', 'style="font-size:9px"');
    });
    inner += txt(104, 243, 'MOSI (MSB first)', 'dg-sub', 'start');
    inner += txt(410, 282, 'CPOL: clock idle level (0 = low, 1 = high).   CPHA: sample on leading edge (0) or trailing edge (1) → four SPI modes.', 'dg-sub');
    inner += txt(410, 300, 'No device address and no ACK: one extra chip-select wire per slave, but very high speed and simple hardware.', 'dg-sub');
    return svg(820, 314, inner, 'SPI bus connections and transfer');
  };

  /* 13 ─ CAN frame */
  D['can-frame'] = () => {
    const fields = [
      [30, 38, 'SOF', 'dg-box-accent'], [68, 112, '11-bit Identifier', 'dg-box-gold'], [180, 40, 'RTR', 'dg-box-soft'], [220, 38, 'IDE', 'dg-box-soft'], [258, 32, 'r0', 'dg-box-soft'], [290, 48, 'DLC', 'dg-box-blue'], [338, 212, 'Data (0–8 bytes)', 'dg-box-teal'], [550, 94, 'CRC (15)', 'dg-box-gold'], [644, 46, 'ACK', 'dg-box-accent'], [690, 46, 'EOF', 'dg-box-soft'], [736, 44, 'IFS', 'dg-box-soft']
    ];
    let inner = txt(410, 28, 'Classical CAN base frame (11-bit identifier) — dominant = 0, recessive = 1', 'dg-text');
    fields.forEach(([x, w, lab, cls]) => {
      inner += rect(x, 66, w, 54, cls, 8) + txt(x + w / 2, 66 + 27 + (lab.length > 10 ? -5 : 4), lab, 'dg-text', 'middle', `style="font-size:${lab.length > 12 ? 9.5 : 10.5}px"`);
      if (lab.length > 10) inner += txt(x + w / 2, 66 + 27 + 10, lab === 'Data (0–8 bytes)' ? 'payload' : '', 'dg-sub', 'middle', 'style="font-size:9px"');
    });
    inner += txt(410, 142, 'Arbitration field decides who wins; CRC + ACK + EOF close the frame', 'dg-sub');
    // Arbitration example
    inner += box(30, 168, 246, 88, '', '', 'dg-box-soft', { rx: 12 }) + txt(44, 190, 'Arbitration example (lowest ID wins)', 'dg-text', 'start');
    const rows = [['Node A · 0x12', '0 0 1 0 0 1 0', 'loses at bit 4'], ['Node B · 0x25', '0 0 1 0 0 1 0', ''], ['Bus (wired-AND)', '0 0 1 0 0 1 0', '']];
    inner += txt(44, 212, 'Node A wants 0x12 = 001 0010 010', 'dg-sub', 'start');
    inner += txt(44, 230, 'Node B wants 0x25 = 010 0101 101', 'dg-sub', 'start');
    inner += txt(44, 246, 'Bit 2: A sends 1, B sends 0 → bus is 0 → A stops, B continues', 'dg-sub', 'start');
    inner += box(292, 168, 240, 88, '', '', 'dg-box-soft', { rx: 12 }) + txt(306, 190, 'Error detection & confinement', 'dg-text', 'start');
    inner += txt(306, 210, '• CRC-15 + 5-bit CRC delimiter', 'dg-sub', 'start') + txt(306, 226, '• bit monitoring & bit stuffing (after five equal bits)', 'dg-sub', 'start') + txt(306, 242, '• ACK slot driven dominant by every receiver', 'dg-sub', 'start');
    inner += box(548, 168, 242, 88, '', '', 'dg-box-soft', { rx: 12 }) + txt(562, 190, 'Physical layer', 'dg-text', 'start');
    inner += txt(562, 210, '• differential CAN_H / CAN_L twisted pair', 'dg-sub', 'start') + txt(562, 226, '• 120 Ω termination at both ends', 'dg-sub', 'start') + txt(562, 242, '• multi-master, up to 1 Mbit/s (classical)', 'dg-sub', 'start');
    inner += txt(410, 292, 'Every node hears every frame; receivers filter by identifier. CAN FD keeps the same idea with a faster data phase and up to 64 bytes.', 'dg-sub');
    return svg(820, 308, inner, 'CAN bus frame format');
  };

  /* 14 ─ Bus hierarchy */
  D['bus-hierarchy'] = () => {
    const panel = (x, title, sub, items, cls) => {
      let out = rect(x, 40, 248, 214, cls, 16) + txt(x + 124, 66, title, 'dg-text') + txt(x + 124, 84, sub, 'dg-sub');
      items.forEach((it, i) => {
        const y = 100 + i * 36;
        out += rect(x + 12, y, 224, 28, 'dg-box', 8) + txt(x + 124, y + 18, it, 'dg-text', 'middle', 'style="font-size:10.5px"');
      });
      return out;
    };
    let inner = panel(18, 'On-chip buses', 'inside the microcontroller / SoC', ['AMBA AHB / AXI — CPU ↔ memory', 'APB — low-power peripherals', 'I²C / SPI controllers, GPIO'], 'dg-box-teal');
    inner += panel(286, 'Board-level serial buses', 'short wires between chips', ['UART / RS-232 — point to point', 'SPI — 4 wires, high speed', 'I²C — 2 wires, addressed', 'CAN — differential, multi-master'], 'dg-box-gold');
    inner += panel(554, 'Backplane & external', 'slots, cables, plug and play', ['ISA — legacy 8/16-bit parallel PC bus', 'PCI — 32/64-bit, plug and play', 'USB — host-centric serial + power'], 'dg-box-blue');
    inner += arr(266, 146, 286, 146, 'dg-line dg-arrow') + arr(534, 146, 554, 146, 'dg-line dg-arrow');
    inner += txt(410, 288, 'Pick the simplest bus that meets bandwidth, pin count, distance and real-time determinism.', 'dg-sub') + txt(410, 306, 'ISA and PCI are parallel expansion buses inside a PC; USB, SPI, I²C and CAN are serial and use far fewer wires.', 'dg-sub');
    return svg(820, 320, inner, 'Types of buses in embedded systems');
  };

  /* 15 ─ Interrupt handling flow */
  D['interrupt-flow'] = () => svg(820, 318, `
    ${box(20, 54, 165, 66, 'Normal execution', 'main program / task', 'dg-box-blue')}
    ${box(215, 54, 190, 66, 'Interrupt request', 'source sets flag · priority check', 'dg-box-gold')}
    ${box(435, 54, 165, 66, 'Finish instruction', 'atomic boundary', 'dg-box')}
    ${box(630, 54, 170, 66, 'Save context', 'PC, PSW, registers → stack', 'dg-box-accent')}
    ${arr(185, 87, 215, 87)}${arr(405, 87, 435, 87)}${arr(600, 87, 630, 87)}
    ${arr(715, 120, 715, 206)}${txt(724, 166, 'vector lookup', 'dg-sub', 'start')}
    ${box(630, 206, 170, 66, 'Fetch ISR address', 'from the vector table', 'dg-box-accent')}
    ${box(435, 206, 165, 66, 'Execute ISR', 'short, non-blocking', 'dg-box-teal')}
    ${box(215, 206, 190, 66, 'Clear flag / acknowledge', 'RETI instruction', 'dg-box')}
    ${box(20, 206, 165, 66, 'Restore context', 'pop PC, PSW, registers', 'dg-box-blue')}
    ${arr(630, 239, 600, 239)}${arr(435, 239, 405, 239)}${arr(215, 239, 185, 239)}
    ${path('M102 272 V300 H8 V87 H20', 'dg-line-accent dg-arrow-accent')}
    ${txt(410, 314, 'Resume exactly where the main program was interrupted', 'dg-sub')}
    ${txt(715, 188, 'IVT: address = base + V × entry size', 'dg-mono-muted', 'middle')}
  `, 'Interrupt handling flow');

  /* 16 ─ IVT layout */
  D['ivt'] = () => {
    const rows = [['0', 'Reset', '0x0000'], ['1', 'External INT0', '0x0003'], ['2', 'Timer 0', '0x000B'], ['3', 'External INT1', '0x0013'], ['4', 'Timer 1', '0x001B'], ['5', 'Serial port', '0x0023']];
    let inner = txt(30, 28, 'Interrupt Vector Table — one entry per source number V', 'dg-text', 'start');
    rows.forEach(([i, n, a], k) => {
      const y = 50 + k * 39, hot = i === '2';
      inner += rect(30, y, 340, 34, hot ? 'dg-box-accent' : 'dg-box', 8);
      inner += txt(52, y + 22, i, 'dg-mono', 'middle') + txt(82, y + 22, n, 'dg-text', 'start', 'style="font-size:12px"') + txt(350, y + 22, '→ ' + a, 'dg-mono', 'end');
    });
    inner += path('M382 181 H408', 'dg-line-accent dg-arrow-accent') + txt(386, 172, 'V = 2', 'dg-mono', 'middle') + txt(386, 202, 'index', 'dg-sub', 'middle');
    inner += box(410, 132, 160, 76, 'CPU', 'reads entry number V', 'dg-box-blue');
    inner += arr(570, 170, 610, 170);
    inner += box(610, 138, 186, 64, 'Jump to ISR', 'Timer 0 handler at 0x000B', 'dg-box-accent');
    inner += box(410, 248, 386, 44, 'Address of ISR = base of table + V × size of one entry', '', 'dg-box-soft', { fs1: '12.5px' });
    inner += txt(410, 70, 'A 64-bit core with 128 entries and 8-byte pointers needs 128 × 8 = 1024 bytes for its IVT.', 'dg-sub');
    return svg(820, 312, inner, 'Interrupt vector table lookup');
  };

  /* 17 ─ Interrupt nesting timeline */
  D['interrupt-nesting'] = () => {
    const x0 = 112, sc = 44, yMain = 70, yA = 132, yB = 194, h = 38;
    const seg = (x1, x2, y, cls, label, labelCls = 'dg-text') => rect(x0 + x1 * sc, y, (x2 - x1) * sc, h, cls, 8) + txt(x0 + (x1 + x2) / 2 * sc, y + 24, label, labelCls, 'middle', 'style="font-size:11px"');
    let inner = txt(410, 26, 'Nested interrupts: a higher-priority request preempts a running ISR', 'dg-text');
    let ticks = '';
    for (let t = 0; t <= 14; t += 2) { ticks += line(x0 + t * sc, 248, x0 + t * sc, 254, 'dg-line-soft') + txt(x0 + t * sc, 270, t + (t === 14 ? ' ms' : ''), 'dg-mono-muted', 'middle'); }
    inner += line(x0, 252, x0 + 14 * sc, 252, 'dg-line');
    inner += ticks;
    inner += txt(96, yMain + 24, 'Main', 'dg-text', 'end') + txt(96, yA + 24, 'ISR A', 'dg-text', 'end') + txt(100, yA + 38, 'lower priority', 'dg-sub', 'end') + txt(96, yB + 24, 'ISR B', 'dg-text', 'end') + txt(100, yB + 38, 'higher priority', 'dg-sub', 'end');
    // background tracks
    [yMain, yA, yB].forEach((y) => { inner += rect(x0, y, 14 * sc, h, 'dg-box-soft', 8, 'opacity=".55"'); });
    inner += seg(0, 3, yMain, 'dg-box-blue', 'main runs', 'dg-text');
    inner += seg(3, 5, yA, 'dg-box-gold', 'IRQ A: ISR A runs', 'dg-text');
    inner += seg(5, 7.5, yB, 'dg-box-accent', 'IRQ B → B runs', 'dg-text');
    inner += seg(7.5, 10, yA, 'dg-box-gold', 'A resumes', 'dg-text');
    inner += seg(10, 14, yMain, 'dg-box-blue', 'main resumes', 'dg-text');
    inner += arr(x0 + 3 * sc, 58, x0 + 3 * sc, 70, 'dg-line-accent dg-arrow-accent') + txt(x0 + 3 * sc + 5, 53, 'IRQ A arrives', 'dg-sub', 'start');
    inner += arr(x0 + 5 * sc, 120, x0 + 5 * sc, 132, 'dg-line-accent dg-arrow-accent') + txt(x0 + 5 * sc + 5, 115, 'IRQ B arrives — preempts A', 'dg-sub', 'start');
    inner += txt(x0 + 7.5 * sc, 247 - 164, '', 'dg-sub');
    inner += txt(410, 300, 'B finishes first (latency includes finishing A’s current instruction). A resumes after B’s RETI. Context for A is saved twice.', 'dg-sub');
    return svg(820, 316, inner, 'Nested interrupt timeline');
  };

  /* 18 ─ RTOS task states */
  D['rtos-states'] = () => svg(820, 354, `
    ${box(336, 26, 148, 50, 'New / created', '', 'dg-box-soft')}
    ${box(70, 128, 150, 62, 'READY', 'waiting for the CPU', 'dg-box-gold')}
    ${box(336, 128, 148, 62, 'RUNNING', 'has the CPU', 'dg-box-accent')}
    ${box(606, 128, 164, 62, 'BLOCKED', 'waiting: event / I/O / delay', 'dg-box-blue', { fs1: '12px' })}
    ${box(310, 266, 190, 52, 'SUSPENDED', 'parked by the programmer', 'dg-box-soft')}
    ${arr(292, 150, 336, 150)}${txt(314, 140, 'dispatch', 'dg-sub')}
    ${arr(336, 182, 292, 182)}${txt(314, 202, 'preempted', 'dg-sub')}
    ${arr(484, 150, 606, 150)}${txt(545, 140, 'wait / block', 'dg-sub')}
    ${arr(606, 182, 484, 182)}${txt(545, 202, 'event / resource', 'dg-sub')}
    ${arr(405, 190, 405, 266, 'dg-line dg-arrow-accent')}${txt(416, 240, 'suspend', 'dg-sub', 'start')}
    ${path('M310 292 H145 V190', 'dg-line dg-arrow')}${txt(226, 286, 'resume → ready', 'dg-sub')}
    ${path('M358 76 V100 H145 V128', 'dg-line dg-arrow')}${txt(292, 96, 'admitted', 'dg-sub')}
    ${path('M292 160 H276 V246 H550 V190', 'dg-line-soft', '')}
    ${txt(410, 340, 'A blocked task consumes no CPU. The scheduler only chooses among READY tasks; the highest-priority ready task runs.', 'dg-sub')}
  `, 'RTOS task state diagram');

  /* 19 ─ Priority inversion */
  D['priority-inversion'] = () => {
    const x0 = 96, sc = 38, W = 16 * sc, h = 40;
    const rows = [['HIGH', 76, 'dg-box-accent'], ['MEDIUM', 138, 'dg-box-gold'], ['LOW', 200, 'dg-box-blue']];
    let inner = '';
    rows.forEach(([lab, y]) => {
      inner += txt(84, y + 25, lab, 'dg-text', 'end');
      inner += rect(x0, y, W, h, 'dg-box-soft', 8, 'opacity=".45"');
    });
    const seg = (t1, t2, y, cls, label, labelCls = 'dg-text') => rect(x0 + t1 * sc, y, (t2 - t1) * sc, h, cls, 8) + txt(x0 + (t1 + t2) / 2 * sc, y + 25, label, labelCls, 'middle', 'style="font-size:10.5px"');
    // Low: 0-2 runs, 2-4 preempted, 4-12 holds mutex, 12-14 runs/releases, rest idle
    inner += seg(0, 2, 200, 'dg-box-blue', 'L runs');
    inner += seg(2, 4, 200, 'dg-box-soft', 'preempted');
    inner += seg(4, 12, 200, 'dg-box-gold', 'L owns mutex, but cannot run!', 'dg-text');
    inner += seg(12, 14, 200, 'dg-box-blue', 'L runs; frees mutex');
    // Medium 4-12
    inner += seg(4, 12, 138, 'dg-box-gold', 'M runs (CPU hog)');
    // High: 2-4 runs, 4-14 blocked, 14-16 runs
    inner += seg(2, 4, 76, 'dg-box-accent', 'H runs');
    inner += seg(4, 14, 76, 'dg-box-soft', 'H blocked waiting for mutex — 10 time units');
    inner += seg(14, 16, 76, 'dg-box-accent', 'H finishes');
    inner += path(`M${x0 + 4 * sc} 62 V52 H${x0 + 14 * sc} V62`, 'dg-line-accent') + txt(x0 + 9 * sc, 46, 'UNBOUNDED PRIORITY INVERSION', 'dg-text', 'middle', 'style="font-size:11px;fill:var(--accent)"');
    for (let t = 0; t <= 16; t += 2) inner += line(x0 + t * sc, 250, x0 + t * sc, 256, 'dg-line-soft') + txt(x0 + t * sc, 272, t, 'dg-mono-muted', 'middle');
    inner += line(x0, 254, x0 + W, 254, 'dg-line');
    inner += txt(410, 298, 'At t=2 high-priority H preempts L; at t=4 H blocks on the mutex L owns. Medium-priority M then preempts L and delays H indirectly.', 'dg-sub');
    inner += txt(410, 316, 'Fix: priority inheritance (L temporarily inherits H’s priority) or priority ceiling protocol.', 'dg-sub');
    return svg(820, 332, inner, 'Priority inversion timeline');
  };

  /* 20 ─ Cyclic scheduling frame table */
  D['cyclic-frame'] = () => {
    const seq = ['T1', 'T2', 'T1', 'T3', 'T1', 'T3', 'T1', 'T2', 'T1', 'T3', 'T1', 'T2', 'T1', 'T3', 'T1', 'T2', 'T1', 'T3', 'T1', 'T2'];
    const col = { T1: 'dg-box-blue', T2: 'dg-box-gold', T3: 'dg-box-teal' };
    let inner = txt(410, 26, 'Cyclic executive: major cycle H = 200 ms split into 20 minor cycles (frames) of F = 10 ms', 'dg-text');
    seq.forEach((t, i) => {
      const row = Math.floor(i / 10), colI = i % 10;
      const x = 44 + colI * 74, y = 78 + row * 86;
      inner += rect(x, y, 68, 42, col[t], 9) + txt(x + 34, y + 27, t, 'dg-text', 'middle', 'style="font-size:13px;font-weight:800"');
      inner += txt(x + 34, y + 58, (i * 10) + '–' + (i * 10 + 10) + ' ms', 'dg-mono-muted', 'middle', 'style="font-size:8.5px"');
    });
    inner += txt(30, 70, 'Frames 1–10', 'dg-sub', 'start') + txt(30, 156, 'Frames 11–20', 'dg-sub', 'start');
    const legend = [['T1: C=4, T=20 → 10 jobs', 'var(--blue)'], ['T2: C=6, T=40 → 5 jobs', 'var(--gold)'], ['T3: C=8, T=50 → 4 jobs', 'var(--teal)']];
    legend.forEach(([lab, c], i) => { inner += `<rect x="${44 + i * 248}" y="250" width="12" height="12" rx="3" fill="${c}"/>` + txt(63 + i * 248, 261, lab, 'dg-sub', 'start'); });
    inner += txt(410, 294, 'H = LCM(20, 40, 50) = 200 ms.  Frame rules: F ≥ longest task C; F divides H; 2F − gcd(F, Tᵢ) ≤ Dᵢ.', 'dg-sub');
    inner += txt(410, 312, 'Every job is placed in a frame at design time; at runtime a timer simply calls the table entry — no scheduler overhead.', 'dg-sub');
    return svg(820, 326, inner, 'Cyclic scheduling frame table');
  };

  /* 21 ─ PIC16F873 architecture */
  D['pic-arch'] = () => svg(820, 430, `
    ${txt(410, 24, 'PIC16F873 — 8-bit Harvard core with a 14-bit instruction word', 'dg-text')}
    ${box(24, 66, 186, 78, 'Program Flash', '4K × 14-bit · program space', 'dg-box-teal')}
    ${box(24, 178, 186, 56, 'Program Counter', '13-bit · plus 8-level stack', 'dg-box-soft')}
    ${box(250, 66, 166, 58, 'Instruction Register', '14-bit instruction', 'dg-box-gold')}
    ${navyBox(250, 156, 166, 80, ['Instruction decode', '& control unit', 'timing / pipeline'])}
    ${box(454, 66, 132, 58, 'W register', 'working accumulator', 'dg-box-blue')}
    ${box(454, 156, 132, 80, '8-bit ALU', 'and status flags', 'dg-box-accent')}
    ${box(632, 66, 164, 78, 'Data RAM', '192 bytes · 4 banks', 'dg-box-blue')}
    ${box(632, 166, 164, 60, 'SFRs', 'TRIS · PORT · ADCON…', 'dg-box-soft')}
    ${arr(210, 100, 250, 100)}${txt(230, 92, '14', 'dg-mono-muted', 'middle')}
    ${arr(117, 178, 117, 144)}${txt(126, 164, 'fetch', 'dg-sub', 'start')}
    ${arr(333, 124, 333, 156)}${arr(520, 124, 520, 156)}
    ${path('M586 100 H610 V100 H632', 'dg-line dg-arrow')}${path('M632 108 H610 V108 H586', 'dg-line dg-arrow')}
    ${path('M586 196 H610 V196 H632', 'dg-line dg-arrow')}${path('M632 204 H610 V204 H586', 'dg-line dg-arrow')}
    ${rect(38, 292, 750, 10, 'dg-box-accent', 5)}
    ${arr(333, 238, 333, 292)}${arr(520, 238, 520, 292)}${arr(430, 292, 430, 334)}${arr(714, 238, 714, 292)}
    ${box(24, 334, 148, 70, 'Timer0 / 1 / 2', '8-bit · 16-bit · 8-bit', 'dg-box-gold')}
    ${box(184, 334, 118, 70, 'CCP / PWM', 'capture · compare', 'dg-box')}
    ${box(314, 334, 124, 70, '10-bit ADC', '5 analog inputs', 'dg-box-teal')}
    ${box(450, 334, 160, 70, 'USART · SPI · I²C', 'serial peripherals', 'dg-box-blue')}
    ${box(622, 334, 174, 70, 'WDT · comparators', 'supervision & analog', 'dg-box')}
    ${arr(98, 334, 98, 302)}${arr(243, 334, 243, 302)}${arr(376, 334, 376, 302)}${arr(530, 334, 530, 302)}${arr(709, 334, 709, 302)}
    ${txt(410, 422, 'f_INST = f_OSC / 4. Most instructions are one instruction cycle; the fetch/execute pipeline overlaps the next fetch.', 'dg-sub')}
  `, 'PIC16F873 architecture block diagram');

  /* 22 ─ PIC digital I/O: TRIS, PORT, LAT */
  D['pic-io'] = () => svg(820, 346, `
    ${rect(26, 40, 430, 252, 'dg-box-soft', 16)}
    ${txt(40, 64, 'INSIDE THE PIC MICROCONTROLLER', 'dg-mono-muted', 'start')}
    ${tag(40, 104, 'Data bus')}${arr(40, 116, 58, 116)}
    ${box(58, 96, 126, 56, 'LATB latch', 'stores the output bit', 'dg-box-blue')}
    ${box(232, 52, 156, 38, 'TRISB bit = 0', '→ output driver enabled', 'dg-box-teal', { rx: 9, fs1: '11.5px' })}
    <path d="M220 162 L276 162 L276 164 L220 224 Z" class="dg-box-gold" transform="translate(0 -16)"/>
    ${txt(248, 172, 'tri-state', 'dg-sub', 'middle', 'style="font-size:9px"')}
    ${line(232, 90, 245, 150, 'dg-line-teal')}
    ${arr(184, 124, 224, 152)}${arr(276, 176, 338, 176)}
    ${txt(300, 120, 'output data', 'dg-sub', 'middle')}
    ${circle(338, 176, 5, 'dg-box-accent')}${txt(332, 206, 'RB0 pin', 'dg-mono', 'end')}
    ${line(342, 176, 500, 176, 'dg-line')}
    ${box(500, 160, 70, 32, '220 Ω', '', 'dg-box', { rx: 6, fs1: '11.5px' })}
    ${line(570, 176, 600, 176, 'dg-line')}
    <path d="M600 162 L630 162 L630 190 L600 190 Z" class="dg-box-accent"/>
    <path d="M630 168 L644 176 L630 184" class="dg-line-accent"/>
    ${line(644, 176, 682, 176, 'dg-line')}${line(664, 176, 664, 196, 'dg-line')}${line(654, 196, 674, 196, 'dg-line')}${line(658, 201, 670, 201, 'dg-line')}
    ${txt(618, 148, 'LED', 'dg-mono', 'middle')}${txt(700, 180, 'active high: pin sources current', 'dg-sub', 'start')}
    ${arr(40, 238, 140, 238)}${box(140, 214, 146, 52, 'PORTB read path', 'reads the physical pin', 'dg-box-gold')}
    ${path('M338 181 V240 H286', 'dg-line dg-arrow')}
    ${txt(410, 286, 'A write to the latch changes the pin; a read of PORT returns what is actually on the pin.', 'dg-sub')}
    ${txt(410, 330, 'Read-modify-write trap: PORTB = PORTB | 0x01 reads pins, modifies, then writes the latch — an external load on another pin can corrupt it. Use LATB where available or a shadow copy.', 'dg-sub')}
  `, 'PIC digital input output circuit');

  /* 23 ─ PIC ADC */
  D['pic-adc'] = () => {
    let inner = txt(410, 26, 'PIC16F873 10-bit ADC — from pin voltage to a number in ADRESH:ADRESL', 'dg-text');
    for (let i = 0; i < 5; i++) inner += box(24, 58 + i * 40, 86, 30, 'AN' + i, '', 'dg-box-teal', { rx: 8, fs1: '11.5px' });
    [24, 64, 104, 144, 184].forEach((y) => { inner += arr(110, y + 15, 168, 142); });
    inner += box(168, 76, 126, 136, 'Analog MUX', 'ADCON0 CHS bits', 'dg-box-gold');
    inner += arr(294, 144, 342, 144);
    inner += box(342, 96, 136, 100, 'Sample & hold', 'switch + C_HOLD', 'dg-box');
    inner += arr(478, 144, 528, 144);
    inner += box(528, 96, 120, 100, '10-bit SAR', 'successive approx.', 'dg-box-accent');
    inner += arr(648, 144, 686, 144);
    inner += box(686, 96, 110, 100, 'ADRESH : ADRESL', '10-bit result', 'dg-box-blue', { fs1: '11.5px' });
    inner += box(528, 34, 120, 40, 'VREF+ / VREF−', 'sets full scale', 'dg-box-teal', { fs1: '11px' });
    inner += arr(588, 74, 588, 96);
    inner += tag(178, 246, '① select channel'); + tag(354, 246, '② acquire (charge C_HOLD)'); + tag(512, 246, '③ convert ≈ 11 T_AD'); + tag(700, 246, '④ read & clear ADIF');
    inner += txt(410, 280, 'D = round( V_IN / V_REF × 1023 )       1 LSB = V_REF / 1024       T_AD = n / f_OSC (n = 2, 8, 32) or F_RC ≈ 4 µs;  ≥ 1.6 µs', 'dg-mono', 'middle', 'style="font-size:10px"');
    inner += txt(410, 304, 'At f_OSC = 20 MHz the smallest legal clock is F_OSC/32: T_AD = 32/20 MHz = 1.6 µs, so 11 T_AD = 17.6 µs per conversion (+ ≈ 2 µs acquisition).', 'dg-sub');
    return svg(820, 318, inner, 'PIC ADC block diagram');
  };

  /* 24 ─ PIC PWM */
  D['pic-pwm'] = () => {
    const x0 = 56, per = 350, duty = 0.4, yH = 150, yL = 226;
    const on = per * duty;
    let d = `M${x0} ${yL} V${yH} H${x0 + on} V${yL} H${x0 + per} V${yH} H${x0 + per + on} V${yL} H${x0 + 2 * per}`;
    let inner = box(56, 34, 230, 56, 'Timer2 + PR2 + prescaler', 'sets the PWM period', 'dg-box-teal') + box(320, 34, 250, 56, 'CCPR1L + CCP1CON<5:4>', 'sets the 10-bit duty value', 'dg-box-accent') + box(604, 34, 160, 56, 'CCP1 pin', 'PWM output', 'dg-box-blue');
    inner += arr(286, 62, 320, 62) + arr(570, 62, 604, 62);
    inner += path(d, 'dg-line-accent', 'stroke-width="2.6"');
    inner += line(x0, 250, x0 + 2 * per, 250, 'dg-line');
    for (let m = 0; m <= 28; m++) { const x = x0 + m * 25; inner += line(x, 246, x, 252, 'dg-line-soft'); if (m % 2 === 0) inner += txt(x, 268, (m * 5) + (m === 28 ? ' ms' : ''), 'dg-mono-muted', 'middle'); }
    inner += path(`M${x0} 122 V112 H${x0 + per} V122`, 'dg-line-teal') + txt(x0 + per / 2, 106, 'T_PWM (period)', 'dg-sub');
    inner += path(`M${x0} 176 V186 H${x0 + on} V176`, 'dg-line') + txt(x0 + on / 2, 202, 'T_ON', 'dg-sub');
    inner += txt(410, 292, 'f_PWM = f_OSC / [ 4 × (PR2 + 1) × Timer2 prescaler ]        Duty (%) = T_ON / T_PWM × 100 = CCPR1L:2bits / [ 4 × (PR2 + 1) ] × 100', 'dg-mono');
    inner += txt(410, 314, 'Bigger PR2 → lower frequency but more duty resolution. With PR2 = 255 the duty value is 10 bits (0–1023).', 'dg-sub');
    return svg(820, 328, inner, 'PWM waveform and period duty relation');
  };

  /* 25 ─ PID closed loop */
  D['pic-pid'] = () => svg(820, 304, `
    ${txt(70, 66, 'Setpoint ω_set', 'dg-text', 'start')}${arr(70, 94, 128, 130)}
    ${circle(150, 150, 20, 'dg-box')}${txt(150, 155, 'Σ', 'dg-text')}${txt(128, 134, '+', 'dg-mono')}${txt(170, 178, '−', 'dg-mono')}
    ${arr(170, 150, 206, 150)}${txt(188, 140, 'e', 'dg-mono', 'middle')}
    ${box(206, 120, 132, 60, 'PID controller', 'P + I + D', 'dg-box-accent')}
    ${arr(338, 150, 384, 150)}${box(384, 120, 112, 60, 'PWM / CCP', 'duty → power', 'dg-box-teal')}
    ${arr(496, 150, 526, 150)}${box(526, 120, 98, 60, 'Motor driver', 'H-bridge', 'dg-box')}
    ${arr(624, 150, 654, 150)}${box(654, 120, 136, 60, 'Motor + encoder', 'speed ω_actual', 'dg-box-blue')}
    ${path('M722 180 V248 H150 V170', 'dg-line-teal dg-arrow-teal')}${txt(430, 264, 'feedback: measured speed', 'dg-sub')}
    ${box(210, 28, 250, 46, 'Timer0 overflow interrupt', 'fixed sampling period, e.g. every 250 µs', 'dg-box-gold', { rx: 10, fs1: '11.5px' })}
    ${arr(335, 74, 335, 120, 'dg-line-accent dg-arrow-accent')}${txt(345, 100, 'starts each PID calculation', 'dg-sub', 'start')}
    ${box(480, 200, 318, 50, 'e[k] = setpoint − measured;  output = Kp·e + Ki·Σe + Kd·Δe', '', 'dg-box-soft', { rx: 10, fs1: '11.5px' })}
    ${txt(410, 294, 'The control loop repeats at a fixed rate. A late or jittery sample changes the effective controller — determinism matters.', 'dg-sub')}
  `, 'PIC PID motor speed control loop');

  window.Diagrams = D;
})();
