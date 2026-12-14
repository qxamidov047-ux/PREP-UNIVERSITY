import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateIeltsOverall,
  calculateSatTotal,
  filterCountries,
  filterUniversities,
  getCefrBandFromIelts,
} from './studyLogic';

test('calculateIeltsOverall rounds accurately to nearest 0.5 band', () => {
  assert.equal(
    calculateIeltsOverall({ listening: 8, reading: 7.5, writing: 7, speaking: 7.5 }),
    7.5,
  );
  assert.equal(
    calculateIeltsOverall({ listening: 7.5, reading: 7, writing: 6.5, speaking: 6.5 }),
    7.0, // 6.875 rounds to 7.0
  );
  assert.equal(
    calculateIeltsOverall({ listening: 6.5, reading: 6.5, writing: 6, speaking: 6 }),
    6.5, // 6.25 rounds up to 6.5
  );
});

test('calculateSatTotal clamps and snaps to nearest 10', () => {
  assert.equal(calculateSatTotal(742, 788), 1530);
  assert.equal(calculateSatTotal(100, 900), 1000);
});

test('getCefrBandFromIelts maps IELTS bands cleanly', () => {
  assert.equal(getCefrBandFromIelts(8.5), 'C2');
  assert.equal(getCefrBandFromIelts(7.5), 'C1');
  assert.equal(getCefrBandFromIelts(6.0), 'B2');
  assert.equal(getCefrBandFromIelts(4.5), 'B1');
});

test('filterUniversities and filterCountries filter accurately', () => {
  assert.equal(filterUniversities('europe', '').length, 2);
  assert.equal(filterUniversities('all', 'mit').length, 1);
  assert.equal(filterCountries('asia', 'seul', 'uz').length, 1);
  assert.equal(filterCountries('all', '', 'en').length, 6);
});
