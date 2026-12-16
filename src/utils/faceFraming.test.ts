import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFaceCropFromBoxes, computeFaceCropLayout } from './faceFraming';

test('computeFaceCropLayout centers portrait face at (50%, 50%) with zero empty edge gaps', () => {
  const focal = { cx: 0.4829, cy: 0.289, zoom: 2.65, aspectRatio: 0.5625 }; // 9:16 portrait
  const layout = computeFaceCropLayout(focal);

  // Image fully covers [0..100%] on both axes
  assert.ok(layout.leftPct <= 0);
  assert.ok(layout.leftPct + layout.widthPct >= 100);
  assert.ok(layout.topPct <= 0);
  assert.ok(layout.topPct + layout.heightPct >= 100);

  // Target face center lands at exact center (50%, 50%) of the square box
  const faceBoxX = layout.leftPct + focal.cx * layout.widthPct;
  const faceBoxY = layout.topPct + focal.cy * layout.heightPct;
  assert.ok(Math.abs(faceBoxX - 50) < 0.05);
  assert.ok(Math.abs(faceBoxY - 50) < 0.05);
});

test('computeFaceCropLayout clamps cleanly on zoom=1 portrait without blank margins', () => {
  const focal = { cx: 0.1, cy: 0.15, zoom: 1.0, aspectRatio: 0.75 }; // 3:4 portrait
  const layout = computeFaceCropLayout(focal);

  assert.equal(layout.widthPct, 100);
  assert.equal(layout.leftPct, 0);
  assert.ok(layout.topPct <= 0);
  assert.ok(layout.topPct + layout.heightPct >= 100);
});

test('computeFaceCropFromBoxes frames single and multi-face groups with headroom', () => {
  const single = computeFaceCropFromBoxes(
    [{ x: 400, y: 150, width: 140, height: 160 }],
    900,
    1600
  );
  assert.ok(single.zoom > 1.5, 'zooms in on full-body portrait face');
  assert.ok(single.cy < 0.2, 'targets upper face region');

  const multi = computeFaceCropFromBoxes(
    [
      { x: 120, y: 200, width: 140, height: 150 },
      { x: 640, y: 210, width: 140, height: 150 },
    ],
    1000,
    1000
  );
  assert.equal(multi.cx, 0.45);
  assert.ok(multi.zoom <= 1.2, 'keeps wide group faces unclipped');
});
