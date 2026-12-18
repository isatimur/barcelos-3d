// data/game.json: six shards, each at a real place of this city, with a clue in pt, en and ru.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const game = read('data/game.json');
const landmarks = new Map(read('data/landmarks.json').map((l) => [l.id, l]));
const pois = read('data/pois.json');
const poiList = Array.isArray(pois) ? pois : pois.pois || pois.items || [];

test('six shards, all with a distinct id', () => {
  assert.equal(game.shards.length, 6);
  assert.equal(new Set(game.shards.map((s) => s.id)).size, 6);
  assert.ok(landmarks.has(game.start_landmark));
});

test('each shard is a landmark, or a point that matches a place in pois.json', () => {
  for (const s of game.shards) {
    if (s.landmark_id) {
      assert.ok(landmarks.has(s.landmark_id), `${s.id}: landmark ${s.landmark_id}`);
    } else {
      const poi = poiList.find((p) => Math.abs(p.lat - s.lat) < 1e-6 && Math.abs(p.lon - s.lon) < 1e-6);
      assert.ok(poi, `${s.id}: no place in pois.json at ${s.lat}, ${s.lon}`);
      assert.ok(['cafe', 'pastry', 'bakery'].includes(poi.kind), `${s.id}: ${poi.kind}`);
    }
  }
  assert.ok(game.shards.some((s) => !s.landmark_id), 'at least one shard is a cafe or a pastelaria');
});

test('each shard has a name, a clue and a lore line in pt, en and ru', () => {
  for (const s of game.shards) {
    for (const key of ['name', 'clue', 'lore']) {
      for (const lang of ['pt', 'en', 'ru']) {
        assert.ok(String(s[`${key}_${lang}`] || '').length > 8, `${s.id}: ${key}_${lang}`);
      }
    }
    assert.ok(s.clue_pt.length <= 140 && s.clue_en.length <= 140, `${s.id}: clue is short`);
  }
});
