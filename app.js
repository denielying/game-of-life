(function () {
  'use strict';

  const { GameOfLife, PRESET_RULES } = window.GameOfLifeEngine;

  const ROWS = 60;
  const COLS = 90;
  const CELL_SIZE = 8;

  const PATTERNS = {
    glider: {
      label: 'Glider',
      rules: ['B3/S23', 'B36/S23'],
      cells: [
        [0, 1, 0],
        [0, 0, 1],
        [1, 1, 1],
      ],
    },
    blinker: {
      label: 'Blinker',
      rules: ['B3/S23', 'B36/S23'],
      cells: [
        [1, 1, 1],
      ],
    },
    pulsar: {
      label: 'Pulsar',
      rules: ['B3/S23', 'B36/S23'],
      cells: [
        [0,0,1,1,1,0,0,0,1,1,1,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0],
        [1,0,0,0,0,1,0,1,0,0,0,0,1],
        [1,0,0,0,0,1,0,1,0,0,0,0,1],
        [1,0,0,0,0,1,0,1,0,0,0,0,1],
        [0,0,1,1,1,0,0,0,1,1,1,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,1,1,1,0,0,0,1,1,1,0,0],
        [1,0,0,0,0,1,0,1,0,0,0,0,1],
        [1,0,0,0,0,1,0,1,0,0,0,0,1],
        [1,0,0,0,0,1,0,1,0,0,0,0,1],
        [0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,1,1,1,0,0,0,1,1,1,0,0],
      ],
    },
    gosper: {
      label: 'Gosper Glider Gun',
      rules: ['B3/S23', 'B36/S23'],
      cells: [
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [1,1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      ],
    },
    rpentomino: {
      label: 'R-pentomino',
      rules: ['B3/S23', 'B36/S23', 'B3/S012345678'],
      cells: [
        [0, 1, 1],
        [1, 1, 0],
        [0, 1, 0],
      ],
    },
    replicator: {
      label: 'HighLife Replicator',
      rules: ['B36/S23'],
      cells: [
        [0, 0, 1, 1, 1],
        [0, 1, 0, 0, 1],
        [1, 0, 0, 0, 1],
        [1, 0, 0, 1, 0],
        [1, 1, 1, 0, 0],
      ],
    },
    domino: {
      label: 'Seeds Domino',
      rules: ['B2/S'],
      cells: [
        [1, 1],
      ],
    },
    block: {
      label: '2x2 Block',
      rules: ['B3/S23', 'B36/S23', 'B3678/S34678', 'B3/S012345678', 'B3/S12345', 'B4678/S35678'],
      cells: [
        [1, 1],
        [1, 1],
      ],
    },
    diamond: {
      label: '3x3 Diamond',
      rules: ['B35678/S5678', 'B3678/S34678', 'B368/S245', 'B4678/S35678', 'B3/S12345'],
      cells: [
        [0, 1, 0],
        [1, 1, 1],
        [0, 1, 0],
      ],
    },
  };

  const game = new GameOfLife({ rows: ROWS, cols: COLS, rulestring: 'B3/S23', wrap: true });
  game.randomize(0.22);

  const appContainer = document.getElementById('app-container');
  const canvas = document.getElementById('life-canvas');
  const ctx = canvas.getContext('2d');

  const playBtn = document.getElementById('play-btn');
  const backBtn = document.getElementById('back-btn');
  const stepBtn = document.getElementById('step-btn');
  const forwardBtn = document.getElementById('forward-btn');
  const randomBtn = document.getElementById('random-btn');
  const clearBtn = document.getElementById('clear-btn');
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const historyRange = document.getElementById('history-range');
  const historyInfo = document.getElementById('history-info');
  const presetSelect = document.getElementById('preset-select');
  const rulestringInput = document.getElementById('rulestring-input');
  const applyRuleBtn = document.getElementById('apply-rule-btn');
  const ruleError = document.getElementById('rule-error');
  const activeRuleEl = document.getElementById('active-rule');
  const generationEl = document.getElementById('generation-count');
  const populationEl = document.getElementById('population-count');
  const patternSelect = document.getElementById('pattern-select');
  const stampBtn = document.getElementById('stamp-btn');
  const pasteLifewikiBtn = document.getElementById('paste-lifewiki-btn');
  const lifewikiDialog = document.getElementById('lifewiki-dialog');
  const lifewikiInput = document.getElementById('lifewiki-input');
  const lifewikiNameInput = document.getElementById('lifewiki-name-input');
  const lifewikiFetchBtn = document.getElementById('lifewiki-fetch-btn');
  const lifewikiQuickInput = document.getElementById('lifewiki-quick-input');
  const lifewikiQuickBtn = document.getElementById('lifewiki-quick-btn');
  const lifewikiApplyRule = document.getElementById('lifewiki-apply-rule');
  const lifewikiError = document.getElementById('lifewiki-error');
  const lifewikiCancelBtn = document.getElementById('lifewiki-cancel-btn');
  const speedRange = document.getElementById('speed-range');
  const speedValue = document.getElementById('speed-value');
  const wrapCheckbox = document.getElementById('wrap-checkbox');
  const infiniteCheckbox = document.getElementById('infinite-checkbox');
  const resetViewBtn = document.getElementById('reset-view-btn');
  const autoZoomBtn = document.getElementById('auto-zoom-btn');
  const viewStat = document.getElementById('view-stat');
  const viewCenterEl = document.getElementById('view-center');
  const zoomLevelEl = document.getElementById('zoom-level');
  const ageKeyEl = document.getElementById('age-key');
  const cellTooltip = document.getElementById('cell-tooltip');

  let hoverState = null;

  const AGE_STOPS = [
    { age: 1, rgb: [74, 222, 128], label: '1' },
    { age: 5, rgb: [34, 211, 238], label: '5' },
    { age: 25, rgb: [96, 165, 250], label: '25' },
    { age: 125, rgb: [245, 158, 11], label: '125' },
    { age: 625, rgb: [244, 63, 94], label: '625+ gen' },
  ];

  const ageColorCache = new Map();

  function colorForAge(age) {
    const first = AGE_STOPS[0];
    const last = AGE_STOPS[AGE_STOPS.length - 1];
    const clampedAge = Math.min(last.age, Math.max(first.age, age));

    const cached = ageColorCache.get(clampedAge);
    if (cached) return cached;

    let colorStr = `rgb(${last.rgb[0]}, ${last.rgb[1]}, ${last.rgb[2]})`;
    for (let i = 0; i < AGE_STOPS.length - 1; i++) {
      const a = AGE_STOPS[i];
      const b = AGE_STOPS[i + 1];
      if (clampedAge <= b.age) {
        const t = (clampedAge - a.age) / (b.age - a.age);
        const r = Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t);
        const g = Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t);
        const bl = Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t);
        colorStr = `rgb(${r}, ${g}, ${bl})`;
        break;
      }
    }

    ageColorCache.set(clampedAge, colorStr);
    return colorStr;
  }

  // Render continuous gradient key
  const gradientTrack = document.createElement('div');
  gradientTrack.className = 'age-gradient-wrap';

  const gradientBar = document.createElement('div');
  gradientBar.className = 'age-gradient-bar';
  const stopColors = AGE_STOPS.map(
    (s, idx) => `rgb(${s.rgb[0]}, ${s.rgb[1]}, ${s.rgb[2]}) ${Math.round((idx / (AGE_STOPS.length - 1)) * 100)}%`
  );
  gradientBar.style.background = `linear-gradient(to right, ${stopColors.join(', ')})`;

  const gradientLabels = document.createElement('div');
  gradientLabels.className = 'age-gradient-labels';
  for (const s of AGE_STOPS) {
    const lbl = document.createElement('span');
    lbl.textContent = s.label;
    gradientLabels.appendChild(lbl);
  }

  gradientTrack.appendChild(gradientBar);
  gradientTrack.appendChild(gradientLabels);
  ageKeyEl.appendChild(gradientTrack);

  let running = false;
  let fps = Number(speedRange.value);
  let lastFrameTime = 0;
  let rafId = null;

  // Camera state (used in infinite mode)
  let camR = 0;
  let camC = 0;
  let cellSize = CELL_SIZE;

  function finiteLayout() {
    const size = Math.max(2, Math.min(canvas.width / COLS, canvas.height / ROWS));
    const width = COLS * size;
    const height = ROWS * size;
    const offsetX = (canvas.width - width) / 2;
    const offsetY = (canvas.height - height) / 2;
    return { size, width, height, offsetX, offsetY };
  }

  function activeCellSize() {
    return game.infinite ? cellSize : finiteLayout().size;
  }

  function activeCam() {
    return game.infinite ? { r: camR, c: camC } : { r: 0, c: 0 };
  }

  // Populate rule presets
  for (const [name, rule] of Object.entries(PRESET_RULES)) {
    const opt = document.createElement('option');
    opt.value = rule;
    opt.textContent = `${name} (${rule})`;
    presetSelect.appendChild(opt);
  }
  const customOpt = document.createElement('option');
  customOpt.value = '__custom__';
  customOpt.textContent = 'Custom';
  presetSelect.appendChild(customOpt);

  function syncPatternDropdown() {
    const isPreset = Object.values(PRESET_RULES).includes(game.rulestring);
    const previous = patternSelect.value;
    patternSelect.innerHTML = '';

    const entries = Object.entries(PATTERNS).filter(([, pat]) => (
      !isPreset || pat.rules.includes(game.rulestring)
    ));

    for (const [key, pat] of entries) {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = pat.label;
      patternSelect.appendChild(opt);
    }

    if (entries.some(([key]) => key === previous)) {
      patternSelect.value = previous;
    }
    stampBtn.disabled = entries.length === 0;
  }

  function syncPresetDropdown() {
    const match = Object.values(PRESET_RULES).includes(game.rulestring);
    presetSelect.value = match ? game.rulestring : '__custom__';
    syncPatternDropdown();
  }

  function render() {
    ctx.fillStyle = '#0a0c10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (game.infinite) {
      const size = cellSize;
      const visibleCols = canvas.width / size;
      const visibleRows = canvas.height / size;

      // Grid lines (skip when zoomed out too far)
      if (size >= 4) {
        ctx.strokeStyle = '#222938';
        ctx.lineWidth = 1;
        ctx.beginPath();

        const startC = Math.floor(camC);
        const endC = Math.ceil(camC + visibleCols);
        for (let c = startC; c <= endC; c++) {
          const x = Math.round((c - camC) * size) + 0.5;
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
        }

        const startR = Math.floor(camR);
        const endR = Math.ceil(camR + visibleRows);
        for (let r = startR; r <= endR; r++) {
          const y = Math.round((r - camR) * size) + 0.5;
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
        }
        ctx.stroke();

        if (size >= 6) {
          ctx.strokeStyle = '#2e374b';
          ctx.beginPath();
          for (let c = startC; c <= endC; c++) {
            if (c % 5 !== 0) continue;
            const x = Math.round((c - camC) * size) + 0.5;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
          }
          for (let r = startR; r <= endR; r++) {
            if (r % 5 !== 0) continue;
            const y = Math.round((r - camR) * size) + 0.5;
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
          }
          ctx.stroke();
        }
      }

      // Origin marker
      const originX = (0 - camC) * size;
      const originY = (0 - camR) * size;
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (originX >= 0 && originX <= canvas.width) {
        ctx.moveTo(originX + 0.5, 0);
        ctx.lineTo(originX + 0.5, canvas.height);
      }
      if (originY >= 0 && originY <= canvas.height) {
        ctx.moveTo(0, originY + 0.5);
        ctx.lineTo(canvas.width, originY + 0.5);
      }
      ctx.stroke();

      // Live cells
      const gap = size >= 4 ? 1 : 0;
      const drawSize = Math.max(1, size - gap);
      const minVisibleR = Math.floor(camR) - 1;
      const maxVisibleR = Math.ceil(camR + visibleRows) + 1;
      const minVisibleC = Math.floor(camC) - 1;
      const maxVisibleC = Math.ceil(camC + visibleCols) + 1;

      game.forEachLiveCell((r, c, age) => {
        if (r < minVisibleR || r > maxVisibleR || c < minVisibleC || c > maxVisibleC) {
          return;
        }
        ctx.fillStyle = colorForAge(age);
        const x = (c - camC) * size + gap;
        const y = (r - camR) * size + gap;
        ctx.fillRect(x, y, drawSize, drawSize);
      });

      const centerR = Math.round(camR + visibleRows / 2);
      const centerC = Math.round(camC + visibleCols / 2);
      viewCenterEl.textContent = `${centerR}, ${centerC}`;
      zoomLevelEl.textContent = `${Math.round(size)}px`;
    } else {
      const { size, width, height, offsetX, offsetY } = finiteLayout();

      // Grid lines
      if (size >= 4) {
        ctx.strokeStyle = '#222938';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let c = 0; c <= COLS; c++) {
          const x = Math.round(offsetX + c * size) + 0.5;
          ctx.moveTo(x, offsetY);
          ctx.lineTo(x, offsetY + height);
        }
        for (let r = 0; r <= ROWS; r++) {
          const y = Math.round(offsetY + r * size) + 0.5;
          ctx.moveTo(offsetX, y);
          ctx.lineTo(offsetX + width, y);
        }
        ctx.stroke();

        if (size >= 6) {
          ctx.strokeStyle = '#2e374b';
          ctx.beginPath();
          for (let c = 0; c <= COLS; c += 5) {
            const x = Math.round(offsetX + c * size) + 0.5;
            ctx.moveTo(x, offsetY);
            ctx.lineTo(x, offsetY + height);
          }
          for (let r = 0; r <= ROWS; r += 5) {
            const y = Math.round(offsetY + r * size) + 0.5;
            ctx.moveTo(offsetX, y);
            ctx.lineTo(offsetX + width, y);
          }
          ctx.stroke();
        }
      }

      // Board boundary
      ctx.strokeStyle = '#2a2f3d';
      ctx.lineWidth = 1;
      ctx.strokeRect(offsetX + 0.5, offsetY + 0.5, width - 1, height - 1);

      // Live cells
      const gap = size >= 4 ? 1 : 0;
      const drawSize = Math.max(1, size - gap);
      game.forEachLiveCell((r, c, age) => {
        ctx.fillStyle = colorForAge(age);
        const x = offsetX + c * size + gap;
        const y = offsetY + r * size + gap;
        ctx.fillRect(x, y, drawSize, drawSize);
      });
    }

    activeRuleEl.textContent = game.rulestring;
    generationEl.textContent = String(game.generation);
    populationEl.textContent = String(game.population);

    backBtn.disabled = !game.canStepBack;
    forwardBtn.disabled = !game.canStepForward;
    const maxIdx = Math.max(0, game.historyLength - 1);
    historyRange.max = String(maxIdx);
    historyRange.value = String(game.historyIndex);
    historyRange.disabled = maxIdx === 0;
    const oldestGen = game.history.length ? game.history[0].generation : 0;
    const latestGen = game.history.length ? game.history[maxIdx].generation : 0;
    historyInfo.textContent = `${game.generation} (${oldestGen}–${latestGen})`;

    updateCellTooltip();
  }

  function updateCellTooltip() {
    if (!hoverState || isPanning) {
      cellTooltip.hidden = true;
      return;
    }

    const { r, c, clientX, clientY } = hoverState;
    const age = game.getAge(r, c);
    if (age <= 0) {
      cellTooltip.hidden = true;
      return;
    }

    const birthGen = game.getBirthGeneration(r, c);
    const swatchColor = colorForAge(age);

    cellTooltip.textContent = '';

    const header = document.createElement('div');
    header.className = 'cell-tooltip-header';

    const swatch = document.createElement('span');
    swatch.className = 'age-swatch';
    swatch.style.background = swatchColor;

    const title = document.createElement('span');
    title.textContent = `Cell (${r}, ${c})`;

    header.appendChild(swatch);
    header.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'cell-tooltip-meta';
    meta.textContent = `Age: ${age} gen · Born: Gen ${birthGen}`;

    cellTooltip.appendChild(header);
    cellTooltip.appendChild(meta);
    cellTooltip.hidden = false;

    const wrapperRect = canvas.parentElement.getBoundingClientRect();
    const tipWidth = cellTooltip.offsetWidth;
    const tipHeight = cellTooltip.offsetHeight;
    let left = clientX - wrapperRect.left + 14;
    let top = clientY - wrapperRect.top + 14;

    if (left + tipWidth > wrapperRect.width - 8) {
      left = Math.max(8, clientX - wrapperRect.left - tipWidth - 10);
    }
    if (top + tipHeight > wrapperRect.height - 8) {
      top = Math.max(8, clientY - wrapperRect.top - tipHeight - 10);
    }

    cellTooltip.style.left = `${left}px`;
    cellTooltip.style.top = `${top}px`;
  }

  function applyRulestring(value) {
    try {
      game.setRulestring(value);
      rulestringInput.value = game.rulestring;
      ruleError.hidden = true;
      ruleError.textContent = '';
      syncPresetDropdown();
      render();
    } catch (err) {
      ruleError.hidden = false;
      ruleError.textContent = err.message;
    }
  }

  function loop(timestamp) {
    if (!running) return;
    const interval = 1000 / fps;
    if (timestamp - lastFrameTime >= interval) {
      lastFrameTime = timestamp;
      game.step();
      render();
    }
    rafId = requestAnimationFrame(loop);
  }

  function setRunning(next) {
    running = next;
    playBtn.textContent = running ? 'Pause' : 'Play';
    if (running) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(loop);
    } else if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  playBtn.addEventListener('click', () => setRunning(!running));

  function syncAfterHistoryJump() {
    rulestringInput.value = game.rulestring;
    syncPresetDropdown();
    render();
  }

  backBtn.addEventListener('click', () => {
    setRunning(false);
    if (game.stepBack()) {
      syncAfterHistoryJump();
    }
  });

  stepBtn.addEventListener('click', () => {
    setRunning(false);
    game.step();
    render();
  });

  forwardBtn.addEventListener('click', () => {
    setRunning(false);
    if (game.stepForward()) {
      syncAfterHistoryJump();
    }
  });

  historyRange.addEventListener('input', () => {
    setRunning(false);
    const targetIdx = Number(historyRange.value);
    if (game.jumpToHistory(targetIdx)) {
      syncAfterHistoryJump();
    }
  });

  randomBtn.addEventListener('click', () => {
    if (game.infinite) {
      const size = activeCellSize();
      const minR = Math.floor(camR);
      const maxR = Math.floor(camR + canvas.height / size) - 1;
      const minC = Math.floor(camC);
      const maxC = Math.floor(camC + canvas.width / size) - 1;
      game.randomize(0.22, { minR, maxR, minC, maxC });
    } else {
      game.randomize(0.22);
    }
    render();
  });

  clearBtn.addEventListener('click', () => {
    setRunning(false);
    game.clear();
    render();
  });

  presetSelect.addEventListener('change', () => {
    if (presetSelect.value !== '__custom__') {
      applyRulestring(presetSelect.value);
    }
  });

  applyRuleBtn.addEventListener('click', () => applyRulestring(rulestringInput.value));

  rulestringInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      applyRulestring(rulestringInput.value);
    }
  });

  function stampPatternAtCenter(pattern) {
    if (game.infinite) {
      const size = activeCellSize();
      const centerR = camR + canvas.height / size / 2;
      const centerC = camC + canvas.width / size / 2;
      const top = Math.floor(centerR - pattern.length / 2);
      const left = Math.floor(centerC - pattern[0].length / 2);
      game.placePattern(pattern, top, left);
    } else {
      const top = Math.floor((ROWS - pattern.length) / 2);
      const left = Math.floor((COLS - pattern[0].length) / 2);
      game.placePattern(pattern, top, left);
    }
    render();
  }

  function parseLifeWikiPattern(raw) {
    const lines = raw.replace(/\r\n?/g, '\n').split('\n');
    const nonEmpty = lines.map((l) => l.trim()).filter(Boolean);
    if (nonEmpty.length === 0) {
      throw new Error('Paste an RLE or Plaintext (.cells) pattern first.');
    }

    const isRLE = nonEmpty.some((l) => /^x\s*=\s*\d+/i.test(l) || /^#/.test(l) || /[!$bo]/i.test(l) && !/^[!.*O01\s]+$/.test(l));

    if (isRLE) {
      let rule = null;
      const bodyLines = [];
      for (const line of nonEmpty) {
        if (line.startsWith('#')) continue;
        const headerMatch = line.match(/^x\s*=\s*\d+\s*,\s*y\s*=\s*\d+(?:\s*,\s*rule\s*=\s*([^\s,]+))?/i);
        if (headerMatch) {
          if (headerMatch[1]) rule = headerMatch[1].trim();
          continue;
        }
        bodyLines.push(line);
      }

      const body = bodyLines.join('');
      const rows = [[]];
      let countStr = '';

      for (let i = 0; i < body.length; i++) {
        const ch = body[i];
        if (ch >= '0' && ch <= '9') {
          countStr += ch;
          continue;
        }
        const count = countStr ? parseInt(countStr, 10) : 1;
        countStr = '';

        if (ch === 'b' || ch === '.') {
          for (let k = 0; k < count; k++) rows[rows.length - 1].push(0);
        } else if (ch === 'o' || ch === 'O' || ch === '*') {
          for (let k = 0; k < count; k++) rows[rows.length - 1].push(1);
        } else if (ch === '$') {
          for (let k = 0; k < count; k++) rows.push([]);
        } else if (ch === '!') {
          break;
        } else if (/\s/.test(ch)) {
          continue;
        } else {
          throw new Error(`Unexpected character "${ch}" in RLE pattern.`);
        }
      }

      while (rows.length > 0 && rows[rows.length - 1].length === 0) rows.pop();
      const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
      if (rows.length === 0 || maxCols === 0) {
        throw new Error('No cells found in RLE pattern.');
      }
      const cells = rows.map((r) => {
        const padded = r.slice();
        while (padded.length < maxCols) padded.push(0);
        return padded;
      });
      return { cells, rule };
    }

    // Plaintext (.cells)
    const gridLines = nonEmpty.filter((l) => !l.startsWith('!'));
    if (gridLines.length === 0) {
      throw new Error('No cells found in Plaintext pattern.');
    }
    const maxCols = gridLines.reduce((m, l) => Math.max(m, l.length), 0);
    const cells = gridLines.map((l) => {
      const row = [];
      for (let i = 0; i < maxCols; i++) {
        const ch = l[i] || '.';
        row.push(ch === 'O' || ch === 'o' || ch === '*' || ch === '1' ? 1 : 0);
      }
      return row;
    });
    return { cells, rule: null };
  }

  stampBtn.addEventListener('click', () => {
    const entry = PATTERNS[patternSelect.value];
    if (!entry) return;
    stampPatternAtCenter(entry.cells);
  });

  pasteLifewikiBtn.addEventListener('click', () => {
    lifewikiError.hidden = true;
    lifewikiError.textContent = '';
    lifewikiDialog.showModal();
    lifewikiInput.focus();
  });

  async function fetchAndStampLifeWiki(name) {
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!slug) {
      throw new Error('Enter a LifeWiki pattern name first.');
    }
    const url = `/api/lifewiki?name=${encodeURIComponent(slug)}`;
    const res = await fetch(url);
    if (!res.ok) {
      const msg = await res.text();
      throw new Error(msg || `Pattern "${name.trim()}" not found on LifeWiki (${res.status}).`);
    }
    const rleText = await res.text();
    const { cells, rule } = parseLifeWikiPattern(rleText);
    if (rule && lifewikiApplyRule.checked) {
      applyRulestring(rule);
    }
    stampPatternAtCenter(cells);
  }

  lifewikiFetchBtn.addEventListener('click', async () => {
    lifewikiError.hidden = true;
    lifewikiError.textContent = '';
    lifewikiFetchBtn.disabled = true;
    lifewikiFetchBtn.textContent = 'Fetching...';
    try {
      await fetchAndStampLifeWiki(lifewikiNameInput.value);
      lifewikiDialog.close();
    } catch (err) {
      lifewikiError.hidden = false;
      lifewikiError.textContent = err.message;
    } finally {
      lifewikiFetchBtn.disabled = false;
      lifewikiFetchBtn.textContent = 'Fetch & Stamp';
    }
  });

  lifewikiNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      lifewikiFetchBtn.click();
    }
  });

  lifewikiQuickBtn.addEventListener('click', async () => {
    ruleError.hidden = true;
    ruleError.textContent = '';
    lifewikiQuickBtn.disabled = true;
    lifewikiQuickBtn.textContent = 'Fetching...';
    try {
      await fetchAndStampLifeWiki(lifewikiQuickInput.value);
    } catch (err) {
      ruleError.hidden = false;
      ruleError.textContent = err.message;
    } finally {
      lifewikiQuickBtn.disabled = false;
      lifewikiQuickBtn.textContent = 'Fetch';
    }
  });

  lifewikiQuickInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      lifewikiQuickBtn.click();
    }
  });

  lifewikiCancelBtn.addEventListener('click', () => {
    lifewikiDialog.close();
  });

  lifewikiDialog.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const { cells, rule } = parseLifeWikiPattern(lifewikiInput.value);
      if (rule && lifewikiApplyRule.checked) {
        applyRulestring(rule);
      }
      stampPatternAtCenter(cells);
      lifewikiError.hidden = true;
      lifewikiDialog.close();
    } catch (err) {
      lifewikiError.hidden = false;
      lifewikiError.textContent = err.message;
    }
  });

  speedRange.addEventListener('input', () => {
    fps = Number(speedRange.value);
    speedValue.textContent = String(fps);
  });

  wrapCheckbox.addEventListener('change', () => {
    game.wrap = wrapCheckbox.checked;
  });

  infiniteCheckbox.addEventListener('change', () => {
    try {
      game.setInfinite(infiniteCheckbox.checked);
      ruleError.hidden = true;
      ruleError.textContent = '';
    } catch (err) {
      infiniteCheckbox.checked = game.infinite;
      ruleError.hidden = false;
      ruleError.textContent = err.message;
      return;
    }

    wrapCheckbox.disabled = game.infinite;
    resetViewBtn.hidden = !game.infinite;
    autoZoomBtn.hidden = !game.infinite;
    viewStat.hidden = !game.infinite;
    if (game.infinite) {
      camR = 0;
      camC = 0;
      cellSize = CELL_SIZE;
    }
    render();
  });

  resetViewBtn.addEventListener('click', () => {
    camR = 0;
    camC = 0;
    cellSize = CELL_SIZE;
    render();
  });

  function autoZoom() {
    if (!game.infinite) return;
    let minR = Infinity;
    let maxR = -Infinity;
    let minC = Infinity;
    let maxC = -Infinity;
    let count = 0;

    game.forEachLiveCell((r, c) => {
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (c < minC) minC = c;
      if (c > maxC) maxC = c;
      count++;
    });

    if (count === 0) {
      camR = 0;
      camC = 0;
      cellSize = CELL_SIZE;
      render();
      return;
    }

    const padding = 4;
    const spanR = maxR - minR + 1 + padding * 2;
    const spanC = maxC - minC + 1 + padding * 2;
    const fitSize = Math.min(canvas.width / spanC, canvas.height / spanR);
    cellSize = Math.min(32, Math.max(2, fitSize));

    const centerR = (minR + maxR + 1) / 2;
    const centerC = (minC + maxC + 1) / 2;
    camR = centerR - canvas.height / cellSize / 2;
    camC = centerC - canvas.width / cellSize / 2;
    render();
  }

  autoZoomBtn.addEventListener('click', autoZoom);

  window.addEventListener('keydown', (e) => {
    if (!game.infinite) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const key = e.key.toLowerCase();
    const panStep = Math.max(1, Math.round(40 / cellSize));
    if (key === 'w') {
      camR -= panStep;
    } else if (key === 's') {
      camR += panStep;
    } else if (key === 'a') {
      camC -= panStep;
    } else if (key === 'd') {
      camC += panStep;
    } else {
      return;
    }
    e.preventDefault();
    render();
  });

  // Mouse drawing & infinite-board pan/zoom
  let isDrawing = false;
  let isPanning = false;
  let drawValue = 1;
  let panStartX = 0;
  let panStartY = 0;
  let panStartCamR = 0;
  let panStartCamC = 0;

  function canvasCoordsFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function cellFromEvent(e) {
    const { x, y } = canvasCoordsFromEvent(e);
    if (game.infinite) {
      return {
        r: Math.floor(camR + y / cellSize),
        c: Math.floor(camC + x / cellSize),
      };
    }
    const { size, offsetX, offsetY } = finiteLayout();
    return {
      r: Math.floor((y - offsetY) / size),
      c: Math.floor((x - offsetX) / size),
    };
  }

  canvas.addEventListener('contextmenu', (e) => {
    if (game.infinite) {
      e.preventDefault();
    }
  });

  canvas.addEventListener('mousedown', (e) => {
    if (game.infinite && (e.button === 1 || e.button === 2 || (e.button === 0 && e.shiftKey))) {
      e.preventDefault();
      isPanning = true;
      const { x, y } = canvasCoordsFromEvent(e);
      panStartX = x;
      panStartY = y;
      panStartCamR = camR;
      panStartCamC = camC;
      canvas.style.cursor = 'grabbing';
      return;
    }

    if (e.button !== 0) return;
    const { r, c } = cellFromEvent(e);
    isDrawing = true;
    drawValue = game.get(r, c) ? 0 : 1;
    game.set(r, c, drawValue);
    render();
  });

  canvas.addEventListener('mousemove', (e) => {
    if (isPanning) {
      hoverState = null;
      cellTooltip.hidden = true;
      const { x, y } = canvasCoordsFromEvent(e);
      const size = activeCellSize();
      camC = panStartCamC - (x - panStartX) / size;
      camR = panStartCamR - (y - panStartY) / size;
      render();
      return;
    }

    const { r, c } = cellFromEvent(e);
    hoverState = { r, c, clientX: e.clientX, clientY: e.clientY };

    if (isDrawing) {
      game.set(r, c, drawValue);
      render();
    } else {
      updateCellTooltip();
    }
  });

  canvas.addEventListener('mouseleave', () => {
    hoverState = null;
    cellTooltip.hidden = true;
  });

  window.addEventListener('mouseup', () => {
    isDrawing = false;
    if (isPanning) {
      isPanning = false;
      canvas.style.cursor = 'crosshair';
    }
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!game.infinite) return;
      e.preventDefault();
      const { x, y } = canvasCoordsFromEvent(e);
      const oldSize = cellSize;
      const zoomFactor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      const nextSize = Math.min(32, Math.max(2, oldSize * zoomFactor));
      if (nextSize === oldSize) return;

      // Keep the world coordinate under the cursor fixed
      const worldC = camC + x / oldSize;
      const worldR = camR + y / oldSize;
      cellSize = nextSize;
      camC = worldC - x / cellSize;
      camR = worldR - y / cellSize;
      render();
    },
    { passive: false }
  );

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      if (appContainer.requestFullscreen) {
        appContainer.requestFullscreen();
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  });

  document.addEventListener('fullscreenchange', () => {
    fullscreenBtn.textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen';
    syncCanvasSize();
  });

  function syncCanvasSize() {
    const rect = canvas.getBoundingClientRect();
    const nextW = Math.max(100, Math.floor(rect.width));
    const nextH = Math.max(100, Math.floor(rect.height));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
      render();
    }
  }

  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => syncCanvasSize());
    observer.observe(canvas);
  } else {
    window.addEventListener('resize', syncCanvasSize);
  }

  syncPresetDropdown();
  syncCanvasSize();
  render();
})();
