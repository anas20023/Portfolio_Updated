import assert from 'node:assert/strict';
import test from 'node:test';
import { distribute, limitTraffic, simulateCache } from '../lib/lab';
import { completions, parseCommand } from '../lib/terminal';

test('bucket refills to capacity while the window only frees expired requests', () => {
  assert.deepEqual(limitTraffic([6, 2, 0, 6], 4, 'bucket', 2).map(x => x.accepted), [4, 2, 0, 4]);
  assert.deepEqual(limitTraffic([5, 2, 3, 4, 4], 4, 'window', 2).map(x => x.accepted), [4, 0, 3, 1, 3]);
});

test('least work assigns each job once and breaks ties by worker index', () => {
  assert.deepEqual(distribute([5, 1, 3, 2], 2, 'round'), [8, 3]);
  assert.deepEqual(distribute([5, 1, 3, 2], 2, 'least'), [5, 6]);
});

test('a hit changes LRU order without changing FIFO order', () => {
  const keys = ['A', 'B', 'A', 'C'];
  const lru = simulateCache(keys, 2, 'lru');
  assert.equal(lru[2].hit, true);
  assert.deepEqual(lru[1].slots, ['A', 'B']);
  assert.equal(lru[3].evicted, 'B');
  assert.equal(simulateCache(keys, 2, 'fifo')[3].evicted, 'A');
});

test('terminal accepts only known commands and explicit theme values', () => {
  for (const input of ['anything', 'constructor', 'help && projects', 'theme blue', 'theme light more']) {
    assert.equal(parseCommand(input), null);
  }
  assert.deepEqual(parseCommand(' Theme DARK '), { command: 'theme', theme: 'dark' });
  assert.deepEqual(completions('proj'), ['projects']);
  assert.deepEqual(completions('theme s'), ['theme system']);
});

