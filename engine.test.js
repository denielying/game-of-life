'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { GameOfLife, parseRulestring } = require('./engine.js');

describe('parseRulestring', () => {
  it('parses standard B/S notation', () => {
    const parsed = parseRulestring('B3/S23');
    assert.equal(parsed.canonical, 'B3/S23');
    assert.equal(parsed.birth[3], true);
    assert.equal(parsed.birth[2], false);
    assert.equal(parsed.survival[2], true);
    assert.equal(parsed.survival[3], true);
    assert.equal(parsed.survival[4], false);
  });

  it('parses case-insensitive and empty survival/birth sections', () => {
    assert.equal(parseRulestring('b36/s23').canonical, 'B36/S23');
    assert.equal(parseRulestring('B2/S').canonical, 'B2/S');
    assert.equal(parseRulestring('B/S012345678').canonical, 'B/S012345678');
  });

  it('parses S/B notation (both lettered and numeric)', () => {
    assert.equal(parseRulestring('S23/B3').canonical, 'B3/S23');
    assert.equal(parseRulestring('23/3').canonical, 'B3/S23');
    assert.equal(parseRulestring('23/36').canonical, 'B36/S23');
  });

  it('rejects invalid rulestrings', () => {
    assert.throws(() => parseRulestring(''), /empty/);
    assert.throws(() => parseRulestring('B3S23'), /single "\/"/);
    assert.throws(() => parseRulestring('B9/S23'), /Invalid digit "9"/);
    assert.throws(() => parseRulestring('B3/23'), /both sides/);
    assert.throws(() => parseRulestring('B3/B2'), /duplicate "B"/);
  });
});

describe('GameOfLife', () => {
  it('simulates a Blinker oscillator in B3/S23', () => {
    const game = new GameOfLife({ rows: 5, cols: 5, rulestring: 'B3/S23', wrap: false });
    // Horizontal blinker at row 2, cols 1..3
    game.placePattern([[1, 1, 1]], 2, 1);

    game.step();
    assert.equal(game.generation, 1);
    assert.equal(game.population, 3);
    assert.equal(game.get(1, 2), 1);
    assert.equal(game.get(2, 2), 1);
    assert.equal(game.get(3, 2), 1);
    assert.equal(game.get(2, 1), 0);

    game.step();
    assert.equal(game.get(2, 1), 1);
    assert.equal(game.get(2, 2), 1);
    assert.equal(game.get(2, 3), 1);
    assert.equal(game.get(1, 2), 0);
  });

  it('allows changing the rulestring mid-simulation without resetting the grid', () => {
    const game = new GameOfLife({ rows: 5, cols: 5, rulestring: 'B3/S23', wrap: false });
    // Place a 2-cell domino
    game.set(2, 1, 1);
    game.set(2, 2, 1);

    // Switch to Seeds (B2/S): all live cells die, cells with 2 neighbors are born
    game.setRulestring('B2/S');
    assert.equal(game.rulestring, 'B2/S');
    assert.equal(game.population, 2);

    game.step();
    // (1,1), (1,2), (3,1), (3,2) each have 2 neighbors; (2,1) and (2,2) had 1 neighbor and die
    assert.equal(game.get(2, 1), 0);
    assert.equal(game.get(2, 2), 0);
    assert.equal(game.get(1, 1), 1);
    assert.equal(game.get(1, 2), 1);
    assert.equal(game.get(3, 1), 1);
    assert.equal(game.get(3, 2), 1);
    assert.equal(game.population, 4);
  });

  it('supports HighLife (B36/S23) birth on 6 neighbors', () => {
    const game = new GameOfLife({ rows: 5, cols: 5, rulestring: 'B36/S23', wrap: false });
    // Surround (2,2) with 6 live neighbors
    const neighbors = [
      [1, 1], [1, 2], [1, 3],
      [2, 1],         [2, 3],
      [3, 1],
    ];
    for (const [r, c] of neighbors) {
      game.set(r, c, 1);
    }
    assert.equal(game.get(2, 2), 0);
    game.step();
    assert.equal(game.get(2, 2), 1);
  });

  it('wraps around edges when wrap=true', () => {
    const game = new GameOfLife({ rows: 4, cols: 4, rulestring: 'B3/S23', wrap: true });
    // Blinker straddling row 0 and row 3
    game.set(0, 0, 1);
    game.set(0, 1, 1);
    game.set(0, 3, 1);

    game.step();
    // Center cell (0,0) stays alive; (3,0) and (1,0) are born via wrapping
    assert.equal(game.get(0, 0), 1);
    assert.equal(game.get(1, 0), 1);
    assert.equal(game.get(3, 0), 1);
    assert.equal(game.population, 3);
  });

  it('simulates an unbounded glider across negative and large coordinates when infinite=true', () => {
    const game = new GameOfLife({ rows: 5, cols: 5, rulestring: 'B3/S23', infinite: true });
    // Glider at (-2, -2) moving down-right
    const glider = [
      [0, 1, 0],
      [0, 0, 1],
      [1, 1, 1],
    ];
    game.placePattern(glider, -2, -2);
    assert.equal(game.population, 5);

    // After 40 generations, glider moves (+10, +10), well past the 5x5 nominal bounds
    for (let i = 0; i < 40; i++) {
      game.step();
    }
    assert.equal(game.population, 5);
    assert.equal(game.get(8, 9), 1);
    assert.equal(game.get(9, 10), 1);
    assert.equal(game.get(10, 8), 1);
    assert.equal(game.get(10, 9), 1);
    assert.equal(game.get(10, 10), 1);
  });

  it('preserves live cells when toggling between finite and infinite modes', () => {
    const game = new GameOfLife({ rows: 5, cols: 5, rulestring: 'B3/S23' });
    game.placePattern([[1, 1, 1]], 2, 1);

    game.setInfinite(true);
    assert.equal(game.population, 3);
    game.step();
    assert.equal(game.get(1, 2), 1);
    assert.equal(game.get(2, 2), 1);
    assert.equal(game.get(3, 2), 1);

    game.setInfinite(false);
    assert.equal(game.population, 3);
    assert.equal(game.get(1, 2), 1);
    assert.equal(game.get(2, 2), 1);
    assert.equal(game.get(3, 2), 1);
  });

  it('rejects B0 rulestrings on an infinite board', () => {
    const game = new GameOfLife({ infinite: true, rulestring: 'B3/S23' });
    assert.throws(() => game.setRulestring('B0/S23'), /B0/);

    const finite = new GameOfLife({ infinite: false, rulestring: 'B0/S23' });
    assert.throws(() => finite.setInfinite(true), /B0/);
  });

  it('records generation history and supports stepBack, stepForward, and jumpToHistory', () => {
    const game = new GameOfLife({ rows: 5, cols: 5, rulestring: 'B3/S23', wrap: false });
    game.placePattern([[1, 1, 1]], 2, 1);

    assert.equal(game.canStepBack, false);
    game.step();
    game.step();
    assert.equal(game.generation, 2);
    assert.equal(game.historyLength, 3);
    assert.equal(game.canStepBack, true);
    assert.equal(game.canStepForward, false);

    // Step back to generation 1 (vertical blinker)
    assert.equal(game.stepBack(), true);
    assert.equal(game.generation, 1);
    assert.equal(game.get(1, 2), 1);
    assert.equal(game.get(2, 2), 1);
    assert.equal(game.get(3, 2), 1);
    assert.equal(game.canStepForward, true);

    // Jump back to generation 0 (horizontal blinker)
    assert.equal(game.jumpToHistory(0), true);
    assert.equal(game.generation, 0);
    assert.equal(game.get(2, 1), 1);
    assert.equal(game.get(2, 2), 1);
    assert.equal(game.get(2, 3), 1);

    // Step forward to generation 1
    assert.equal(game.stepForward(), true);
    assert.equal(game.generation, 1);
    assert.equal(game.get(1, 2), 1);
  });

  it('caps history at maxHistory and works in infinite mode', () => {
    const game = new GameOfLife({ rows: 5, cols: 5, rulestring: 'B3/S23', infinite: true, maxHistory: 3 });
    game.placePattern([[1, 1, 1]], 0, 0);

    for (let i = 0; i < 5; i++) {
      game.step();
    }
    assert.equal(game.generation, 5);
    assert.equal(game.historyLength, 3);
    assert.equal(game.history[0].generation, 3);

    assert.equal(game.stepBack(), true);
    assert.equal(game.generation, 4);
    assert.equal(game.stepBack(), true);
    assert.equal(game.generation, 3);
    assert.equal(game.stepBack(), false);
  });

  it('tracks cell age across generations, history, and infinite mode', () => {
    const game = new GameOfLife({ rows: 5, cols: 5, rulestring: 'B3/S23', wrap: false });
    // Blinker: center (2,2) survives every step; arms alternate newborn (age 1)
    game.placePattern([[1, 1, 1]], 2, 1);
    assert.equal(game.getAge(2, 2), 1);

    game.step();
    assert.equal(game.getAge(2, 2), 2);
    assert.equal(game.getAge(1, 2), 1);
    assert.equal(game.getAge(3, 2), 1);

    game.step();
    assert.equal(game.getAge(2, 2), 3);
    assert.equal(game.getAge(2, 1), 1);
    assert.equal(game.getAge(1, 2), 0);

    // Stepping back restores exact age
    game.stepBack();
    assert.equal(game.getAge(2, 2), 2);
    assert.equal(game.getAge(1, 2), 1);

    // Switching to infinite mode preserves cell age
    game.setInfinite(true);
    assert.equal(game.getAge(2, 2), 2);
    assert.equal(game.getBirthGeneration(2, 2), 0);
    assert.equal(game.getBirthGeneration(1, 2), 1);
    assert.equal(game.getBirthGeneration(0, 0), null);
    game.step();
    assert.equal(game.getAge(2, 2), 3);
    assert.equal(game.getBirthGeneration(2, 2), 0);
    assert.equal(game.getBirthGeneration(2, 1), 2);
  });
});
