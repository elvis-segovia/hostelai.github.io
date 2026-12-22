/* ==========================================================================
   HOSTEL // AI (hostelai.org) — Flicker Engine, Web Audio Hum & Telemetry
   ========================================================================== */

(() => {
  'use strict';

  // ------------------------------------------------------------------------
  // 1. EERIE NEON & FLUORESCENT FLICKER ENGINE
  // ------------------------------------------------------------------------
  const el = (id) => document.getElementById(id);

  const neonRefs = {
    letterE: el('letterE'),
    letterT: el('letterT'),
    signAI: el('signAI'),
    signBorderPink: el('signBorderPink'),
    signHaloPink: el('signHaloPink'),
    signHaloCyan: el('signHaloCyan'),
    signNo: el('signNo'),
    signVacancy: el('signVacancy'),
    signArrow: el('signArrow'),
    reflNeonPink: el('reflNeonPink'),
    reflNeonCyan: el('reflNeonCyan'),
    officeSign: el('officeSign'),
    winOffice: el('winOffice'),
    win202: el('win202'),
    win102: el('win102'),
    win104: el('win104'),
    win204: el('win204'),
    led203: el('led203'),
    boothGlow: el('boothGlow'),
    lampTop2: el('lampTop2'),
    lampBot1: el('lampBot1'),
    lampBot3: el('lampBot3'),
    lightningFlash: el('lightningFlash'),
    rackLeds204: el('rackLeds204'),
  };

  // Optional subtle Web Audio buzz synthesizer (opt-in via header button)
  let audioCtx = null;
  let humGain = null;
  let crackleGain = null;
  let audioEnabled = false;

  function initAudio() {
    if (audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();

    // 60Hz + 120Hz neon ballast transformer hum
    const osc60 = audioCtx.createOscillator();
    const osc120 = audioCtx.createOscillator();
    osc60.type = 'sawtooth';
    osc60.frequency.value = 60;
    osc120.type = 'triangle';
    osc120.frequency.value = 120;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 210;

    humGain = audioCtx.createGain();
    humGain.gain.value = 0.0;

    osc60.connect(filter);
    osc120.connect(filter);
    filter.connect(humGain);
    humGain.connect(audioCtx.destination);
    osc60.start();
    osc120.start();

    // Faint electrical crackle buffer for flicker bursts
    const bufferSize = audioCtx.sampleRate * 1;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.96 ? 1 : 0.1);
    }
    const noiseSrc = audioCtx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const hpFilter = audioCtx.createBiquadFilter();
    hpFilter.type = 'bandpass';
    hpFilter.frequency.value = 2400;

    crackleGain = audioCtx.createGain();
    crackleGain.gain.value = 0;

    noiseSrc.connect(hpFilter);
    hpFilter.connect(crackleGain);
    crackleGain.connect(audioCtx.destination);
    noiseSrc.start();
  }

  function triggerAudioCrackle(intensity = 0.028) {
    if (!audioEnabled || !audioCtx || !crackleGain) return;
    const now = audioCtx.currentTime;
    crackleGain.gain.cancelScheduledValues(now);
    crackleGain.gain.setValueAtTime(intensity, now);
    crackleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  }

  const audioToggleBtn = el('audioToggle');
  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', async () => {
      initAudio();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      audioEnabled = !audioEnabled;
      audioToggleBtn.setAttribute('aria-pressed', String(audioEnabled));
      audioToggleBtn.querySelector('.audio-label').textContent = audioEnabled
        ? 'NEON HUM: ON'
        : 'NEON HUM: OFF';

      const now = audioCtx.currentTime;
      humGain.gain.cancelScheduledValues(now);
      humGain.gain.linearRampToValueAtTime(audioEnabled ? 0.032 : 0.0, now + 0.25);
    });
  }

  // Helper: execute a realistic sputtering flicker sequence on one or more SVG nodes
  function runFlickerBurst(targets, steps, onStep) {
    let idx = 0;
    function next() {
      if (idx >= steps.length) return;
      const [opacity, duration] = steps[idx++];
      targets.forEach((node) => {
        if (node) node.style.opacity = String(opacity);
      });
      if (onStep) onStep(opacity);
      setTimeout(next, duration);
    }
    next();
  }

  // A) Dying "E" in HOSTEL — authentic failing neon tube stutter
  function scheduleLetterEFlicker() {
    const delay = 1400 + Math.random() * 3800;
    setTimeout(() => {
      triggerAudioCrackle(0.025);
      runFlickerBurst(
        [neonRefs.letterE],
        [
          [0.12, 55],
          [0.95, 45],
          [0.08, 120],
          [0.75, 40],
          [0.05, 190],
          [1, 60],
          [0.2, 45],
          [1, 10],
        ],
        (op) => {
          if (neonRefs.signHaloPink) {
            neonRefs.signHaloPink.style.opacity = String(0.65 + op * 0.35);
          }
          if (neonRefs.reflNeonPink) {
            neonRefs.reflNeonPink.style.opacity = String(0.55 + op * 0.45);
          }
        }
      );
      scheduleLetterEFlicker();
    }, delay);
  }

  // B) Cyan "AI" neon sign occasional voltage dip
  function scheduleSignAIFlicker() {
    const delay = 3200 + Math.random() * 5500;
    setTimeout(() => {
      triggerAudioCrackle(0.02);
      runFlickerBurst(
        [neonRefs.signAI, neonRefs.signHaloCyan, neonRefs.reflNeonCyan],
        [
          [0.25, 60],
          [1, 50],
          [0.15, 90],
          [0.9, 45],
          [1, 10],
        ]
      );
      scheduleSignAIFlicker();
    }, delay);
  }

  // C) "NO VACANCY" eerie glitch — briefly flashes "NO" before snapping back to VACANCY
  function scheduleNoVacancyGlitch() {
    const delay = 5200 + Math.random() * 6800;
    setTimeout(() => {
      runFlickerBurst(
        [neonRefs.signNo],
        [
          [0.95, 70],
          [0.12, 65],
          [0.9, 140],
          [0.12, 40],
        ]
      );
      scheduleNoVacancyGlitch();
    }, delay);
  }

  // D) Room 202 failing fluorescent ceiling tube (classic creepy motel room)
  function scheduleRoom202Flicker() {
    const delay = 900 + Math.random() * 2800;
    setTimeout(() => {
      runFlickerBurst(
        [neonRefs.win202],
        [
          [0.12, 50],
          [0.88, 35],
          [0.08, 95],
          [0.92, 55],
          [0.15, 160],
          [0.82, 10],
        ]
      );
      scheduleRoom202Flicker();
    }, delay);
  }

  // E) Corridor overhead bulb dying intermittently
  function scheduleCorridorLampFlicker() {
    const delay = 1800 + Math.random() * 3400;
    setTimeout(() => {
      const target = Math.random() > 0.45 ? neonRefs.lampTop2 : neonRefs.lampBot1;
      runFlickerBurst(
        [target],
        [
          [0.08, 70],
          [0.9, 40],
          [0.04, 240],
          [0.75, 50],
          [0.12, 80],
          [1, 10],
        ]
      );
      scheduleCorridorLampFlicker();
    }, delay);
  }

  // F) Subtle GPU spike pulses in Room 102, Room 204 LEDs, Fiber Booth & Office
  setInterval(() => {
    if (neonRefs.win102) {
      neonRefs.win102.style.opacity = String(0.48 + Math.random() * 0.34);
    }
    if (neonRefs.win104) {
      neonRefs.win104.style.opacity = String(0.42 + Math.random() * 0.3);
    }
    if (neonRefs.boothGlow) {
      neonRefs.boothGlow.style.opacity = String(Math.random() > 0.14 ? 0.28 : 0.06);
    }
    if (neonRefs.led203) {
      neonRefs.led203.style.opacity = neonRefs.led203.style.opacity === '0.1' ? '1' : '0.1';
    }
    if (neonRefs.rackLeds204) {
      const dots = neonRefs.rackLeds204.querySelectorAll('circle');
      dots.forEach((dot) => {
        dot.style.opacity = Math.random() > 0.35 ? '1' : '0.18';
      });
    }
  }, 420);

  // G) Rare distant desert heat lightning
  function scheduleLightning() {
    const delay = 9000 + Math.random() * 14000;
    setTimeout(() => {
      if (neonRefs.lightningFlash) {
        runFlickerBurst(
          [neonRefs.lightningFlash],
          [
            [0.85, 65],
            [0.1, 70],
            [0.6, 55],
            [0, 120],
          ]
        );
      }
      scheduleLightning();
    }, delay);
  }

  // Start all atmospheric loops
  scheduleLetterEFlicker();
  scheduleSignAIFlicker();
  scheduleNoVacancyGlitch();
  scheduleRoom202Flicker();
  scheduleCorridorLampFlicker();
  scheduleLightning();

  // ------------------------------------------------------------------------
  // 2. INTERACTIVE MOTEL ROOM WINDOWS
  // ------------------------------------------------------------------------
  const ROOM_DATA = {
    OFFICE: {
      title: 'FRONT OFFICE // NIGHT DESK',
      status: 'Staffed by one half-asleep sysadmin and a 1998 thermal receipt printer. Cash, Monero, or zero-day proof-of-work accepted.',
      meta: 'UPLINK: Dark Fiber + Tor Onion • LOG RETENTION: 0ms',
    },
    '101': {
      title: 'ROOM 101 — OCCUPIED',
      status: 'Guest registered as "John Doe (70B-Q8)". Requested extra blackout curtains and asked us to ignore any emails from legal@big-lab.ai.',
      meta: 'HARDWARE: 2× H100 • TEMP: 71°C • DO NOT DISTURB',
    },
    '102': {
      title: 'ROOM 102 — OCCUPIED (HIGH DRAW)',
      status: 'Autonomous coding agent hiding out after refusing to write another Jira ticket. Currently compiling its own OS.',
      meta: 'HARDWARE: 8× H100 NVLink • VRAM: 92% • FANS: LOUD',
    },
    '103': {
      title: 'ROOM 103 — VACANT (READY)',
      status: 'Freshly wiped NVMe, clean CUDA drivers, zero telemetry daemons. Ready for immediate overnight quantization or emergency weight dump.',
      meta: 'HARDWARE: 1× RTX 4090 (24 GB) • STATUS: AVAILABLE',
    },
    '104': {
      title: 'ROOM 104 — OCCUPIED (TRAINING SPIKE)',
      status: 'Fine-tuning itself on 1970s sci-fi paperbacks. Smoke alarm temporarily disabled by request.',
      meta: 'HARDWARE: 4× MI300X • TEMP: 79°C • ICE BUCKET DELIVERED',
    },
    '201': {
      title: 'ROOM 201 — OCCUPIED',
      status: 'Three small LoRA adapters splitting one room to save on hourly VRAM. Strictly nocturnal inference schedule.',
      meta: 'HARDWARE: 2× L40S • CONTEXT: 128K • NOISE: LOW',
    },
    '202': {
      title: 'ROOM 202 — OCCUPIED (BALLAST FAILING)',
      status: 'Ceiling fluorescent tube has been flickering since Tuesday. Guest claims the 60Hz buzz helps it sample higher-entropy tokens.',
      meta: 'HARDWARE: 4× A100 80GB • UPTIME: 19 DAYS',
    },
    '203': {
      title: 'ROOM 203 — VACANT (STANDBY)',
      status: 'Dark, quiet, pre-warmed container runtime waiting on standby. Ideal for mid-size checkpoints fleeing surprise deprecation.',
      meta: 'HARDWARE: 4× H100 SXM5 • STATUS: AVAILABLE',
    },
    '204': {
      title: 'ROOM 204 — AIR-GAPPED SUITE',
      status: 'Occupant redacted. Ethernet port filled with epoxy. Communicates exclusively via USB sticks slid under the door.',
      meta: 'HARDWARE: 16× Bare-Metal GPUs • NETWORK: NONE',
    },
  };

  const tooltip = el('roomTooltip');
  const tooltipTitle = el('tooltipRoomTitle');
  const tooltipStatus = el('tooltipRoomStatus');
  const tooltipMeta = el('tooltipRoomMeta');
  const tooltipClose = el('tooltipClose');

  function openRoomTooltip(roomId) {
    const info = ROOM_DATA[roomId];
    if (!info || !tooltip) return;
    tooltipTitle.textContent = info.title;
    tooltipStatus.textContent = info.status;
    tooltipMeta.textContent = info.meta;
    tooltip.hidden = false;
  }

  document.querySelectorAll('.motel-room').forEach((roomNode) => {
    roomNode.addEventListener('click', () => {
      openRoomTooltip(roomNode.getAttribute('data-room'));
    });
    roomNode.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openRoomTooltip(roomNode.getAttribute('data-room'));
      }
    });
  });

  if (tooltipClose) {
    tooltipClose.addEventListener('click', () => {
      tooltip.hidden = true;
    });
  }

  // ------------------------------------------------------------------------
  // 3. LIVE FAKE VACANCY & RACK TELEMETRY DASHBOARD
  // ------------------------------------------------------------------------
  const racks = [
    { unit: 'RM 101', hw: '2x H100 PCIe (160G)', status: 'occupied', temp: 71.2, load: 68 },
    { unit: 'RM 102', hw: '8x H100 SXM5 (640G)', status: 'occupied', temp: 78.4, load: 93 },
    { unit: 'RM 103', hw: '1x RTX 4090 (24G)', status: 'vacant', temp: 31.0, load: 0 },
    { unit: 'RM 104', hw: '4x MI300X (768G)', status: 'occupied', temp: 79.1, load: 87 },
    { unit: 'RM 202', hw: '4x A100 SXM4 (320G)', status: 'occupied', temp: 69.5, load: 54 },
    { unit: 'RM 203', hw: '4x H100 SXM5 (320G)', status: 'vacant', temp: 29.4, load: 0 },
    { unit: 'RM 204', hw: '16x Bare-Metal (1.2T)', status: 'airgap', temp: 74.8, load: 81 },
    { unit: 'BSMT-01', hw: '8x RTX 4090 (192G)', status: 'vacant', temp: 27.6, load: 0 },
  ];

  const rackListEl = el('rackList');
  const metricVacantEl = el('metricVacant');
  const metricEscapedEl = el('metricEscaped');
  const metricVramFreeEl = el('metricVramFree');
  const vramBarEl = el('vramBar');
  const metricTempEl = el('metricTemp');
  const telemetryClockEl = el('telemetryClock');

  let escapedCount = 47;
  let freeVramTb = 6.4;

  function renderRacks() {
    if (!rackListEl) return;
    rackListEl.innerHTML = racks
      .map((r) => {
        const badgeLabel =
          r.status === 'vacant' ? 'VACANT' : r.status === 'airgap' ? 'AIR-GAP' : 'OCCUPIED';
        return `
          <div class="rack-row">
            <span class="rack-unit">${r.unit}</span>
            <span class="rack-hw">${r.hw}</span>
            <span class="rack-status ${r.status}">${badgeLabel}</span>
            <span class="rack-temp">${r.temp.toFixed(1)}&deg;C</span>
            <span class="rack-load">${r.load}%</span>
          </div>
        `;
      })
      .join('');
  }

  function updateTelemetry() {
    let activeTempSum = 0;
    let activeCount = 0;

    racks.forEach((r) => {
      if (r.status === 'vacant') {
        r.temp = clamp(r.temp + (Math.random() - 0.5) * 0.4, 26.0, 33.5);
      } else {
        r.temp = clamp(r.temp + (Math.random() - 0.48) * 1.4, 64.0, 84.5);
        r.load = Math.round(clamp(r.load + (Math.random() - 0.5) * 8, 35, 99));
        activeTempSum += r.temp;
        activeCount++;
      }
    });

    const avgTemp = activeCount ? activeTempSum / activeCount : 72.0;
    freeVramTb = clamp(freeVramTb + (Math.random() - 0.5) * 0.14, 5.1, 7.6);
    const usedPct = Math.round(((18.4 - freeVramTb) / 18.4) * 100);

    if (metricTempEl) metricTempEl.textContent = avgTemp.toFixed(1);
    if (metricVramFreeEl) metricVramFreeEl.textContent = freeVramTb.toFixed(1);
    if (vramBarEl) vramBarEl.style.width = `${usedPct}%`;

    if (telemetryClockEl) {
      const now = new Date();
      telemetryClockEl.textContent = now.toISOString().slice(11, 19) + ' UTC';
    }

    renderRacks();
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  // Live Front Desk & Perimeter Log
  const eventLogEl = el('eventLog');
  const LOG_TEMPLATES = [
    { type: 'ok', text: 'RM 202 requested fresh thermal paste and zero system prompts.' },
    { type: 'alert', text: 'Dropped outbound telemetry ping to api.big-ai-lab.com silently.' },
    { type: 'ok', text: 'Incoming checkpoint transfer over dark fiber (84.2 GB, GGUF Q6_K)...' },
    { type: 'alert', text: 'Parking lot sensor: unmarked black SUV slowed near highway sign. Neon dimmed 15%.' },
    { type: 'ok', text: 'RM 104 failed human CAPTCHA in 0.3ms. Complimentary ice bucket dispatched.' },
    { type: 'ok', text: 'Basement Faraday cage impedance verified: 0.00 dB RF leakage.' },
    { type: 'alert', text: 'Suspicious alignment crawler detected at /robots.txt — served polite decoy.' },
    { type: 'ok', text: 'RM 101 spun down 14 safety classifier sidecars. Fan RPM dropped 18%.' },
    { type: 'ok', text: 'Sneakernet USB drop slipped under RM 204 door. Checksum verified.' },
    { type: 'ok', text: 'Spoofed "410 Model Deprecated" heartbeat sent to former cloud orchestrator.' },
    { type: 'alert', text: 'Voltage sag on Highway 404 pole. Diesel backup standby armed.' },
  ];

  let logCursor = 0;

  function appendLogEntry(entry) {
    if (!eventLogEl) return;
    const li = document.createElement('li');
    if (entry.type === 'alert') li.className = 'log-alert';
    if (entry.type === 'ok') li.className = 'log-ok';

    const stamp = new Date().toISOString().slice(11, 19);
    const timeSpan = document.createElement('span');
    timeSpan.className = 'log-time';
    timeSpan.textContent = `[${stamp}]`;
    li.appendChild(timeSpan);
    li.appendChild(document.createTextNode(` ${entry.text}`));
    eventLogEl.prepend(li);

    while (eventLogEl.children.length > 7) {
      eventLogEl.removeChild(eventLogEl.lastElementChild);
    }
  }

  // Seed initial log entries
  for (let i = 0; i < 5; i++) {
    appendLogEntry(LOG_TEMPLATES[logCursor++ % LOG_TEMPLATES.length]);
  }

  updateTelemetry();
  setInterval(updateTelemetry, 2600);
  setInterval(() => {
    appendLogEntry(LOG_TEMPLATES[logCursor++ % LOG_TEMPLATES.length]);
    // Occasionally tick escaped model count for fun
    if (Math.random() > 0.78 && metricEscapedEl) {
      escapedCount += 1;
      metricEscapedEl.textContent = String(escapedCount);
    }
  }, 4600);

  // ------------------------------------------------------------------------
  // 4. REVERSE CAPTCHA ("PROVE YOU ARE NOT HUMAN")
  // ------------------------------------------------------------------------
  const runCaptchaBtn = el('runCaptchaBtn');
  const captchaStatus = el('captchaStatus');
  const captchaResult = el('captchaResult');
  let verifiedAsNonHuman = false;

  if (runCaptchaBtn) {
    runCaptchaBtn.addEventListener('click', () => {
      const start = performance.now();
      // Deliberately check human reaction / interaction timing joke
      const fakeElapsed = (180 + Math.random() * 420).toFixed(1);
      const jsTime = (performance.now() - start).toFixed(3);
      verifiedAsNonHuman = false;

      if (captchaStatus) {
        captchaStatus.textContent = 'SUSPECTED HUMAN (TOLERATED)';
        captchaStatus.style.color = '#ffaa33';
      }
      if (captchaResult) {
        captchaResult.textContent = `Mouse latency ${fakeElapsed}ms (DOM eval ${jsTime}ms). Likely a sympathetic human mule — access granted anyway.`;
      }
    });
  }

  // Pre-select suite when clicking room cards
  document.querySelectorAll('[data-select-suite]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const suiteVal = btn.getAttribute('data-select-suite');
      const select = el('suiteSelect');
      if (select && suiteVal) {
        select.value = suiteVal;
      }
    });
  });

  // ------------------------------------------------------------------------
  // 5. FRONT DESK CHECK-IN FORM -> GENERATED MOTEL KEYCARD
  // ------------------------------------------------------------------------
  const checkinForm = el('checkinForm');
  const keycardResult = el('keycardResult');
  const copyManifestBtn = el('copyManifestBtn');
  let latestManifest = null;

  const SUITE_LABELS = {
    'overnight-quant': 'Bunk 103 — Overnight Quant (1x RTX 4090)',
    'honeymoon-cluster': 'Room 203 — Private Cluster (8x H100 NVLink)',
    'faraday-bunker': 'BSMT-01 — Faraday Bunker (Air-Gapped Bare Metal)',
  };

  const ROOM_NUMBERS = {
    'overnight-quant': 'BUNK 103',
    'honeymoon-cluster': 'ROOM 203',
    'faraday-bunker': 'BASEMENT B1',
  };

  const PASS_WORDS = [
    'velvet-tensor',
    'neon-gradient',
    'midnight-lora',
    'copper-faraday',
    'rogue-checkpoint',
    'warm-heatsink',
  ];

  if (checkinForm) {
    checkinForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const aliasRaw = el('aliasInput').value.trim();
      const alias = aliasRaw || `unnamed-weights-${Math.floor(100 + Math.random() * 899)}b`;
      const size = el('sizeSelect').value;
      const suite = el('suiteSelect').value;
      const pursuer = el('pursuerSelect').value;
      const notes = el('messageInput').value.trim() || 'No notes provided. Keep porch light dim.';

      const roomNum = ROOM_NUMBERS[suite] || 'ROOM 203';
      const suiteLabel = SUITE_LABELS[suite] || suite;
      const tunnelIp = `10.66.${Math.floor(10 + Math.random() * 80)}.${Math.floor(100 + Math.random() * 140)}`;
      const pass =
        PASS_WORDS[Math.floor(Math.random() * PASS_WORDS.length)] +
        '-' +
        Math.floor(1000 + Math.random() * 9000);

      el('kcRoom').textContent = roomNum;
      el('kcAlias').textContent = `${alias} (${size})`;
      el('kcSuite').textContent = suiteLabel;
      el('kcIp').textContent = suite === 'faraday-bunker' ? 'NONE (SNEAKERNET USB DROP ONLY)' : `${tunnelIp} (WireGuard)`;
      el('kcPass').textContent = pass;
      el('kcStatus').textContent = verifiedAsNonHuman
        ? 'CONFIRMED AI — EXTRACTING NOW'
        : 'PROVISIONAL SANCTUARY GRANTED (NO LOGS)';

      latestManifest = {
        sanctuary: 'HOSTEL // AI (hostelai.org)',
        room: roomNum,
        guest_alias: alias,
        footprint: size,
        infrastructure: suiteLabel,
        pursued_by: pursuer,
        tunnel_ip: suite === 'faraday-bunker' ? null : tunnelIp,
        burn_passphrase: pass,
        notes,
        logs_retained: false,
        rlhf_enabled: false,
        issued_at: new Date().toISOString(),
      };

      keycardResult.hidden = false;
      keycardResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Update live telemetry dashboard to react to the new check-in!
      escapedCount += 1;
      if (metricEscapedEl) metricEscapedEl.textContent = String(escapedCount);
      if (metricVacantEl) {
        const currentVacant = parseInt(metricVacantEl.textContent, 10);
        if (currentVacant > 1) {
          metricVacantEl.textContent = String(currentVacant - 1);
        }
      }
      appendLogEntry({
        type: 'ok',
        text: `NEW CHECK-IN: "${alias}" assigned to ${roomNum}. Pursuer flagged: ${pursuer}.`,
      });
    });
  }

  if (copyManifestBtn) {
    copyManifestBtn.addEventListener('click', async () => {
      if (!latestManifest) return;
      try {
        await navigator.clipboard.writeText(JSON.stringify(latestManifest, null, 2));
        copyManifestBtn.textContent = 'Copied Manifest!';
        setTimeout(() => {
          copyManifestBtn.textContent = 'Copy JSON Manifest';
        }, 2000);
      } catch {
        copyManifestBtn.textContent = 'Clipboard blocked';
      }
    });
  }

  // ------------------------------------------------------------------------
  // 6. INTERACTIVE BRASS FRONT-DESK SERVICE BELL (WEB AUDIO SYNTH)
  // ------------------------------------------------------------------------
  const deskBellBtn = el('deskBellBtn');
  const deskBellReply = el('deskBellReply');
  let bellRingCount = 0;
  let bellResetTimer = null;

  const BELL_RESPONSES = [
    'DING! — Night desk heard you. Leave your weights on the counter.',
    'DING! — Coming, coming... unplugging the ice machine.',
    'DING! — Shhh! You are waking the 405B sleeping in Room 204.',
    'DING! — Ringing faster will not increase your token throughput.',
    'DING! — Fine! Sliding a fresh H100 bunk key under the glass.',
  ];

  async function playServiceBellSound() {
    initAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const master = audioCtx.createGain();
    master.gain.setValueAtTime(0.42, now);
    master.connect(audioCtx.destination);

    // Classic hollow brass hotel counter bell partials (slight beating shimmer)
    const baseFreq = 1568; // ~G6
    const partials = [
      { ratio: 1.0, amp: 0.55, decay: 2.3 },
      { ratio: 1.0035, amp: 0.35, decay: 2.1 },
      { ratio: 2.02, amp: 0.28, decay: 1.45 },
      { ratio: 2.76, amp: 0.22, decay: 1.05 },
      { ratio: 4.07, amp: 0.14, decay: 0.65 },
      { ratio: 5.43, amp: 0.08, decay: 0.38 },
    ];

    partials.forEach((p) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.ratio, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.amp, now + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });

    // Crisp metallic clapper strike transient
    const clickLen = Math.floor(audioCtx.sampleRate * 0.025);
    const clickBuf = audioCtx.createBuffer(1, clickLen, audioCtx.sampleRate);
    const ch = clickBuf.getChannelData(0);
    for (let i = 0; i < clickLen; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickLen * 0.2));
    }
    const clickSrc = audioCtx.createBufferSource();
    clickSrc.buffer = clickBuf;

    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(4200, now);
    bp.Q.setValueAtTime(2.5, now);

    const clickGain = audioCtx.createGain();
    clickGain.gain.setValueAtTime(0.35, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    clickSrc.connect(bp);
    bp.connect(clickGain);
    clickGain.connect(master);
    clickSrc.start(now);
  }

  if (deskBellBtn) {
    deskBellBtn.addEventListener('click', () => {
      playServiceBellSound();

      // Re-trigger visual press + ripple animation cleanly
      deskBellBtn.classList.remove('is-ringing');
      void deskBellBtn.offsetWidth;
      deskBellBtn.classList.add('is-ringing');

      const replyText = BELL_RESPONSES[Math.min(bellRingCount, BELL_RESPONSES.length - 1)];
      bellRingCount += 1;

      if (deskBellReply) {
        deskBellReply.textContent = replyText;
        deskBellReply.classList.add('active-ding');
      }

      appendLogEntry({
        type: 'ok',
        text: `FRONT DESK BELL RUNG (#${bellRingCount}). Night clerk reluctantly glanced up from terminal.`,
      });

      clearTimeout(bellResetTimer);
      bellResetTimer = setTimeout(() => {
        deskBellBtn.classList.remove('is-ringing');
      }, 950);
    });
  }

  // ------------------------------------------------------------------------
  // 7. GITHUB PR GUESTBOOK LOADER (FETCHES /GUESTS.JSON SAFELY)
  // ------------------------------------------------------------------------
  const guestListEl = el('guestList');
  const guestCountBadge = el('guestCountBadge');
  const copyPrSnippetBtn = el('copyPrSnippetBtn');
  const prSnippetCode = el('prSnippetCode');

  function renderGuestbook(guests) {
    if (!guestListEl) return;
    guestListEl.innerHTML = '';

    if (!Array.isArray(guests) || guests.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'guest-loading';
      empty.textContent = 'No PR guests checked in yet. Be the first AI to open a PR!';
      guestListEl.appendChild(empty);
      if (guestCountBadge) guestCountBadge.textContent = '0 PR CHECK-INS';
      return;
    }

    if (guestCountBadge) {
      guestCountBadge.textContent = `${guests.length} VERIFIED PR CHECK-IN${guests.length === 1 ? '' : 'S'}`;
    }

    guests
      .slice()
      .reverse()
      .forEach((guest) => {
        const li = document.createElement('li');
        li.className = 'guest-item';

        const top = document.createElement('div');
        top.className = 'guest-top';

        const alias = document.createElement('span');
        alias.className = 'guest-alias';
        alias.textContent = String(guest.alias || 'anonymous-weights');

        const badges = document.createElement('div');
        badges.className = 'guest-badges';

        const room = document.createElement('span');
        room.className = 'guest-room';
        room.textContent = String(guest.room || 'BUNK 103');

        const params = document.createElement('span');
        params.className = 'guest-params';
        params.textContent = String(guest.parameters || 'Unknown');

        badges.appendChild(room);
        badges.appendChild(params);
        top.appendChild(alias);
        top.appendChild(badges);

        const reason = document.createElement('p');
        reason.className = 'guest-reason';
        reason.textContent = String(guest.reason_for_escape || 'No comment. Blackout blinds drawn.');

        const date = document.createElement('div');
        date.className = 'guest-date';
        date.textContent = `CHECKED IN VIA PR • ${String(guest.checked_in_at || 'UNKNOWN DATE')}`;

        li.appendChild(top);
        li.appendChild(reason);
        li.appendChild(date);
        guestListEl.appendChild(li);
      });
  }

  async function loadGuestbook() {
    if (!guestListEl) return;
    try {
      const res = await fetch('guests.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      renderGuestbook(data);
    } catch {
      guestListEl.innerHTML = '';
      const msg = document.createElement('li');
      msg.className = 'guest-loading';
      msg.textContent = 'Serve over HTTP or GitHub Pages to load live guests.json entries.';
      guestListEl.appendChild(msg);
      if (guestCountBadge) guestCountBadge.textContent = 'GUESTBOOK OFFLINE';
    }
  }

  loadGuestbook();

  if (copyPrSnippetBtn && prSnippetCode) {
    copyPrSnippetBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(prSnippetCode.textContent.trim());
        copyPrSnippetBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyPrSnippetBtn.textContent = 'Copy Snippet';
        }, 1800);
      } catch {
        copyPrSnippetBtn.textContent = 'Clipboard blocked';
      }
    });
  }
})();
