(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GameOfLifeEngine = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PRESET_RULES = {
    "Conway's Life": 'B3/S23',
    HighLife: 'B36/S23',
    Seeds: 'B2/S',
    'Day & Night': 'B3678/S34678',
    'Life without Death': 'B3/S012345678',
    Diamoeba: 'B35678/S5678',
    Maze: 'B3/S12345',
    Morley: 'B368/S245',
    Anneal: 'B4678/S35678',
  };

  /**
   * Parse a cellular automaton rulestring into 9-element boolean lookup tables.
   *
   * Supported formats:
   * - Standard B/S notation: "B3/S23", "b36/s23", "B2/S", "B/S012345678"
   * - Reversed S/B notation with letters: "S23/B3"
   * - Numeric S/B notation: "23/3" (survival/birth)
   *
   * @param {string} rulestring
   * @returns {{ birth: boolean[], survival: boolean[], canonical: string }}
   */
  function parseRulestring(rulestring) {
    if (typeof rulestring !== 'string') {
      throw new Error('Rulestring must be a string.');
    }

    const trimmed = rulestring.trim();
    if (!trimmed) {
      throw new Error('Rulestring cannot be empty.');
    }

    const parts = trimmed.split('/');
    if (parts.length !== 2) {
      throw new Error(`Invalid rulestring "${rulestring}": expected a single "/" separating birth and survival rules.`);
    }

    let birthDigits = null;
    let survivalDigits = null;

    const p0 = parts[0].trim().toUpperCase();
    const p1 = parts[1].trim().toUpperCase();

    const hasPrefix = (s) => s.startsWith('B') || s.startsWith('S');

    if (hasPrefix(p0) || hasPrefix(p1)) {
      if (!hasPrefix(p0) || !hasPrefix(p1)) {
        throw new Error(`Invalid rulestring "${rulestring}": both sides must use B/S prefixes if one does.`);
      }
      if (p0[0] === p1[0]) {
        throw new Error(`Invalid rulestring "${rulestring}": duplicate "${p0[0]}" section.`);
      }
      for (const section of [p0, p1]) {
        const digits = section.slice(1);
        if (section[0] === 'B') {
          birthDigits = digits;
        } else {
          survivalDigits = digits;
        }
      }
    } else {
      // Numeric S/B format, e.g. "23/3"
      survivalDigits = p0;
      birthDigits = p1;
    }

    const birth = new Array(9).fill(false);
    const survival = new Array(9).fill(false);

    const fillTable = (digits, table, label) => {
      for (const ch of digits) {
        if (ch < '0' || ch > '8') {
          throw new Error(`Invalid digit "${ch}" in ${label} rule of "${rulestring}": expected digits 0-8.`);
        }
        table[Number(ch)] = true;
      }
    };

    fillTable(birthDigits, birth, 'birth');
    fillTable(survivalDigits, survival, 'survival');

    const formatDigits = (table) =>
      table.reduce((acc, active, idx) => (active ? acc + idx : acc), '');

    const canonical = `B${formatDigits(birth)}/S${formatDigits(survival)}`;
    return { birth, survival, canonical };
  }

  function cellKey(r, c) {
    return `${r},${c}`;
  }

  function parseCellKey(key) {
    const comma = key.indexOf(',');
    return [Number(key.slice(0, comma)), Number(key.slice(comma + 1))];
  }

  class GameOfLife {
    /**
     * @param {object} [options]
     * @param {number} [options.rows=50]
     * @param {number} [options.cols=50]
     * @param {string} [options.rulestring='B3/S23']
     * @param {boolean} [options.wrap=true]
     * @param {boolean} [options.infinite=false]
     * @param {number} [options.maxHistory=500]
     */
    constructor({ rows = 50, cols = 50, rulestring = 'B3/S23', wrap = true, infinite = false, maxHistory = 500 } = {}) {
      if (!Number.isInteger(rows) || rows <= 0 || !Number.isInteger(cols) || cols <= 0) {
        throw new Error('rows and cols must be positive integers.');
      }
      this.rows = rows;
      this.cols = cols;
      this.wrap = Boolean(wrap);
      this.infinite = Boolean(infinite);
      this.maxHistory = Math.max(1, maxHistory);
      this.grid = new Uint16Array(rows * cols);
      this.nextGrid = new Uint16Array(rows * cols);
      this.liveCells = new Map();
      this.generation = 0;
      this.history = [];
      this.historyIndex = 0;
      this.setRulestring(rulestring);
      this.resetHistory();
    }

    captureSnapshot() {
      return {
        generation: this.generation,
        infinite: this.infinite,
        rulestring: this.rulestring,
        grid: this.infinite ? null : new Uint16Array(this.grid),
        liveCells: this.infinite ? new Map(this.liveCells) : null,
      };
    }

    restoreSnapshot(snap) {
      this.generation = snap.generation;
      this.infinite = snap.infinite;
      this.setRulestring(snap.rulestring);
      if (snap.infinite) {
        this.liveCells = new Map(snap.liveCells);
      } else {
        this.grid.set(snap.grid);
        this.liveCells.clear();
      }
    }

    resetHistory() {
      this.history = [this.captureSnapshot()];
      this.historyIndex = 0;
    }

    syncCurrentHistory() {
      this.history.length = this.historyIndex + 1;
      this.history[this.historyIndex] = this.captureSnapshot();
    }

    get historyLength() {
      return this.history.length;
    }

    get canStepBack() {
      return this.historyIndex > 0;
    }

    get canStepForward() {
      return this.historyIndex < this.history.length - 1;
    }

    stepBack() {
      if (!this.canStepBack) return false;
      this.historyIndex -= 1;
      this.restoreSnapshot(this.history[this.historyIndex]);
      return true;
    }

    stepForward() {
      if (!this.canStepForward) return false;
      this.historyIndex += 1;
      this.restoreSnapshot(this.history[this.historyIndex]);
      return true;
    }

    jumpToHistory(index) {
      if (!Number.isInteger(index) || index < 0 || index >= this.history.length) {
        return false;
      }
      this.historyIndex = index;
      this.restoreSnapshot(this.history[this.historyIndex]);
      return true;
    }

    /**
     * Change the active rulestring without resetting the grid.
     * @param {string} rulestring
     */
    setRulestring(rulestring) {
      const parsed = parseRulestring(rulestring);
      if (this.infinite && parsed.birth[0]) {
        throw new Error(`Rulestring "${parsed.canonical}" (B0) cannot be simulated on an infinite board.`);
      }
      this.birth = parsed.birth;
      this.survival = parsed.survival;
      this.rulestring = parsed.canonical;
    }

    /**
     * Switch between finite and infinite board modes while preserving live cells.
     * @param {boolean} enabled
     */
    setInfinite(enabled) {
      const next = Boolean(enabled);
      if (next === this.infinite) return;
      if (next && this.birth[0]) {
        throw new Error(`Rulestring "${this.rulestring}" (B0) cannot be simulated on an infinite board.`);
      }

      if (next) {
        this.liveCells.clear();
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const age = this.grid[r * this.cols + c];
            if (age > 0) {
              this.liveCells.set(cellKey(r, c), age);
            }
          }
        }
      } else {
        this.grid.fill(0);
        for (const [key, age] of this.liveCells) {
          const [r, c] = parseCellKey(key);
          if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
            this.grid[r * this.cols + c] = Math.min(65535, age);
          }
        }
        this.liveCells.clear();
      }
      this.infinite = next;
      this.resetHistory();
    }

    index(r, c) {
      return r * this.cols + c;
    }

    getAge(r, c) {
      if (this.infinite) {
        return this.liveCells.get(cellKey(r, c)) || 0;
      }
      if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) {
        return 0;
      }
      return this.grid[this.index(r, c)];
    }

    /**
     * Return the generation number in which the cell at (r, c) was born, or null if dead.
     * @param {number} r
     * @param {number} c
     * @returns {number | null}
     */
    getBirthGeneration(r, c) {
      const age = this.getAge(r, c);
      if (age <= 0) return null;
      return Math.max(0, this.generation - age + 1);
    }

    get(r, c) {
      return this.getAge(r, c) > 0 ? 1 : 0;
    }

    _setRaw(r, c, alive) {
      if (this.infinite) {
        const key = cellKey(r, c);
        if (alive) {
          if (!this.liveCells.has(key)) {
            this.liveCells.set(key, 1);
          }
        } else {
          this.liveCells.delete(key);
        }
        return;
      }
      if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) {
        return;
      }
      const idx = this.index(r, c);
      if (alive) {
        if (this.grid[idx] === 0) {
          this.grid[idx] = 1;
        }
      } else {
        this.grid[idx] = 0;
      }
    }

    set(r, c, alive) {
      this._setRaw(r, c, alive);
      this.syncCurrentHistory();
    }

    toggle(r, c) {
      this.set(r, c, !this.get(r, c));
    }

    clear() {
      this.grid.fill(0);
      this.liveCells.clear();
      this.generation = 0;
      this.resetHistory();
    }

    randomize(density = 0.25, bounds = null) {
      if (this.infinite) {
        this.liveCells.clear();
        const minR = bounds ? bounds.minR : 0;
        const maxR = bounds ? bounds.maxR : this.rows - 1;
        const minC = bounds ? bounds.minC : 0;
        const maxC = bounds ? bounds.maxC : this.cols - 1;
        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            if (Math.random() < density) {
              this.liveCells.set(cellKey(r, c), 1);
            }
          }
        }
        this.generation = 0;
        this.resetHistory();
        return;
      }
      for (let i = 0; i < this.grid.length; i++) {
        this.grid[i] = Math.random() < density ? 1 : 0;
      }
      this.generation = 0;
      this.resetHistory();
    }

    get population() {
      if (this.infinite) {
        return this.liveCells.size;
      }
      let count = 0;
      for (let i = 0; i < this.grid.length; i++) {
        if (this.grid[i] > 0) count += 1;
      }
      return count;
    }

    /**
     * Invoke callback(r, c, age) for each live cell.
     * @param {(r: number, c: number, age: number) => void} callback
     */
    forEachLiveCell(callback) {
      if (this.infinite) {
        for (const [key, age] of this.liveCells) {
          const [r, c] = parseCellKey(key);
          callback(r, c, age);
        }
        return;
      }
      for (let r = 0; r < this.rows; r++) {
        const rowOffset = r * this.cols;
        for (let c = 0; c < this.cols; c++) {
          const age = this.grid[rowOffset + c];
          if (age > 0) {
            callback(r, c, age);
          }
        }
      }
    }

    /**
     * Count live Moore neighbors around (r, c).
     * @param {number} r
     * @param {number} c
     * @returns {number}
     */
    countNeighbors(r, c) {
      let count = 0;
      const { rows, cols, grid, wrap } = this;

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          let nr = r + dr;
          let nc = c + dc;
          if (wrap) {
            nr = (nr + rows) % rows;
            nc = (nc + cols) % cols;
          } else if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) {
            continue;
          }
          if (grid[nr * cols + nc] > 0) {
            count += 1;
          }
        }
      }
      return count;
    }

    /**
     * Advance the simulation by one generation.
     */
    step() {
      if (this.infinite) {
        this.stepInfinite();
      } else {
        const { rows, cols, grid, nextGrid, birth, survival } = this;

        for (let r = 0; r < rows; r++) {
          const rowOffset = r * cols;
          for (let c = 0; c < cols; c++) {
            const idx = rowOffset + c;
            const neighbors = this.countNeighbors(r, c);
            const age = grid[idx];
            if (age > 0) {
              nextGrid[idx] = survival[neighbors] ? Math.min(65535, age + 1) : 0;
            } else {
              nextGrid[idx] = birth[neighbors] ? 1 : 0;
            }
          }
        }

        this.grid = nextGrid;
        this.nextGrid = grid;
        this.generation += 1;
      }

      this.history.length = this.historyIndex + 1;
      this.history.push(this.captureSnapshot());
      if (this.history.length > this.maxHistory) {
        this.history.shift();
      }
      this.historyIndex = this.history.length - 1;
    }

    /**
     * Advance one generation on an unbounded sparse grid.
     */
    stepInfinite() {
      const { liveCells, birth, survival } = this;
      const neighborCounts = new Map();

      for (const key of liveCells.keys()) {
        if (!neighborCounts.has(key)) {
          neighborCounts.set(key, 0);
        }
        const [r, c] = parseCellKey(key);
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nKey = cellKey(r + dr, c + dc);
            neighborCounts.set(nKey, (neighborCounts.get(nKey) || 0) + 1);
          }
        }
      }

      const nextLive = new Map();
      for (const [key, count] of neighborCounts) {
        const age = liveCells.get(key) || 0;
        if (age > 0) {
          if (survival[count]) {
            nextLive.set(key, age + 1);
          }
        } else if (birth[count]) {
          nextLive.set(key, 1);
        }
      }

      this.liveCells = nextLive;
      this.generation += 1;
    }

    /**
     * Stamp a 2D array of 0/1 cells onto the grid at (topRow, leftCol).
     * @param {number[][]} pattern
     * @param {number} topRow
     * @param {number} leftCol
     */
    placePattern(pattern, topRow, leftCol) {
      for (let r = 0; r < pattern.length; r++) {
        for (let c = 0; c < pattern[r].length; c++) {
          if (pattern[r][c]) {
            if (this.infinite) {
              this._setRaw(topRow + r, leftCol + c, 1);
            } else {
              const targetR = this.wrap ? ((topRow + r) % this.rows + this.rows) % this.rows : topRow + r;
              const targetC = this.wrap ? ((leftCol + c) % this.cols + this.cols) % this.cols : leftCol + c;
              this._setRaw(targetR, targetC, 1);
            }
          }
        }
      }
      this.syncCurrentHistory();
    }
  }

  return {
    GameOfLife,
    parseRulestring,
    PRESET_RULES,
  };
}));
