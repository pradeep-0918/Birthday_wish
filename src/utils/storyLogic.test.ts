import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyMediaOverrides,
  clampChapter,
  computeAsymmetricGallerySlot,
  computeEffectiveAudioVolume,
  computeNextLetterStep,
  cycleIndex,
  formatMediaTime,
  getChapterTransitionSpec,
  getNextChapter,
  getOrderedPolaroids,
  moveFirstVideoToLast,
  sortVideosByPriorityOrder,
  splitIntoSentences,
} from './storyLogic';

test('clampChapter bounds chapters within 1..6', () => {
  assert.equal(clampChapter(0), 1);
  assert.equal(clampChapter(-3), 1);
  assert.equal(clampChapter(3), 3);
  assert.equal(clampChapter(6), 6);
  assert.equal(clampChapter(99), 6);
  assert.equal(clampChapter(Number.NaN), 1);
});

test('getNextChapter returns next id or null on final chapter 6', () => {
  assert.equal(getNextChapter(1), 2);
  assert.equal(getNextChapter(5), 6);
  assert.equal(getNextChapter(6), null);
});

test('cycleIndex wraps forward and backward across array length', () => {
  assert.equal(cycleIndex(0, -1, 5), 4);
  assert.equal(cycleIndex(4, 1, 5), 0);
  assert.equal(cycleIndex(2, 1, 5), 3);
  assert.equal(cycleIndex(0, 1, 0), 0);
});

test('getOrderedPolaroids rotates items starting at focalIndex', () => {
  const ordered = getOrderedPolaroids(['a', 'b', 'c'], 1);
  assert.deepEqual(
    ordered.map((x) => x.item),
    ['b', 'c', 'a']
  );
});

test('computeAsymmetricGallerySlot assigns editorial roles dynamically', () => {
  assert.equal(computeAsymmetricGallerySlot(0).role, 'hero');
  assert.equal(computeAsymmetricGallerySlot(1).role, 'tall');
  assert.equal(computeAsymmetricGallerySlot(2).role, 'accent');
  assert.equal(computeAsymmetricGallerySlot(3).role, 'wide');
  assert.equal(computeAsymmetricGallerySlot(6).role, 'hero');
});

test('computeNextLetterStep reveals lines progressively and advances across pages', () => {
  const counts = [3, 2];
  const s1 = computeNextLetterStep({ pageIndex: 0, revealedLines: 1 }, counts);
  assert.deepEqual(s1, {
    pageIndex: 0,
    revealedLines: 2,
    isPageComplete: false,
    isLetterComplete: false,
  });

  const s2 = computeNextLetterStep({ pageIndex: 0, revealedLines: 2 }, counts);
  assert.deepEqual(s2, {
    pageIndex: 0,
    revealedLines: 3,
    isPageComplete: true,
    isLetterComplete: false,
  });

  const s3 = computeNextLetterStep({ pageIndex: 0, revealedLines: 3 }, counts);
  assert.deepEqual(s3, {
    pageIndex: 1,
    revealedLines: 1,
    isPageComplete: false,
    isLetterComplete: false,
  });
});

test('computeEffectiveAudioVolume ducks when video plays without exceeding base volume', () => {
  assert.equal(computeEffectiveAudioVolume(0.7, false), 0.7);
  assert.equal(computeEffectiveAudioVolume(0.7, true), 0.12);
  assert.equal(computeEffectiveAudioVolume(0.05, true), 0.05);
});

test('formatMediaTime formats mm:ss cleanly', () => {
  assert.equal(formatMediaTime(0), '0:00');
  assert.equal(formatMediaTime(65), '1:05');
  assert.equal(formatMediaTime(132), '2:12');
});

test('splitIntoSentences splits paragraphs cleanly on sentence punctuation', () => {
  const sentences = splitIntoSentences('First thought. Second thought! Third thought?');
  assert.deepEqual(sentences, ['First thought.', 'Second thought!', 'Third thought?']);
});

test('getChapterTransitionSpec maps all 6 sequential transitions, Seed of Light replay, and arbitrary jump', () => {
  assert.equal(getChapterTransitionSpec(1, 2).kind, 'tribute-to-letter');
  assert.equal(getChapterTransitionSpec(2, 3).kind, 'letter-to-memories');
  assert.equal(getChapterTransitionSpec(3, 4).kind, 'memories-to-cinema');
  assert.equal(getChapterTransitionSpec(4, 5).kind, 'cinema-to-surprise');
  assert.equal(getChapterTransitionSpec(5, 6).kind, 'surprise-to-finale');
  assert.equal(getChapterTransitionSpec(6, 1).kind, 'finale-to-tribute');
  assert.equal(getChapterTransitionSpec(1, 6).kind, 'soft-warp');
});

test('applyMediaOverrides injects stored object URLs by item id without mutating defaults', () => {
  const clips = [
    { id: 'reel-1', label: 'A', customSrc: undefined },
    { id: 'reel-2', label: 'B', customSrc: undefined },
  ];
  const merged = applyMediaOverrides(clips, { 'reel-2': 'blob:test-video' });
  assert.equal(merged[0].customSrc, undefined);
  assert.equal(merged[1].customSrc, 'blob:test-video');
  assert.equal(clips[1].customSrc, undefined);
});

test('sortVideosByPriorityOrder places video 31 first, 32 second, 30 third, and remaining clips after', () => {
  const input = [
    { id: 'a', name: 'extra_clip.mp4' },
    { id: 'b', name: 'VID-20261207-WA0030.mp4' },
    { id: 'c', name: 'IMG_0032.mov' },
    { id: 'd', name: 'video_31.mp4' },
    { id: 'e', name: 'celebration.mp4' },
  ];
  const sorted = sortVideosByPriorityOrder(input);
  assert.deepEqual(
    sorted.map((x) => x.id),
    ['d', 'c', 'b', 'a', 'e']
  );
});

test('moveFirstVideoToLast rotates the first clip to the end', () => {
  assert.deepEqual(moveFirstVideoToLast(['v1', 'v2', 'v3', 'v4']), ['v2', 'v3', 'v4', 'v1']);
  assert.deepEqual(moveFirstVideoToLast(['only']), ['only']);
  assert.deepEqual(moveFirstVideoToLast([]), []);
});

test('sortVideosByPriorityOrder pins explicit priorityKeys first across formatted labels and raw filenames', () => {
  const clips = [
    { id: '1', name: 'VID-20260610-WA0031.mp4' },
    { id: '2', name: 'VID 20260623 WA0010' },
    { id: '3', name: 'VID-20260610-WA0026.mp4' },
    { id: '4', name: 'Happy Birthday Kavi' },
    { id: '5', name: 'VID_20260409_151251.mp4' },
    { id: '6', name: 'VID_20260409_151307.mp4' },
  ];
  const ordered = sortVideosByPriorityOrder(clips, [
    'VID 20260623 WA0010',
    'Happy Birthday Kavi',
    'VID 20260409 151307',
  ]);
  assert.deepEqual(
    ordered.slice(0, 3).map((c) => c.id),
    ['2', '4', '6']
  );
});
