import { useCallback, useEffect, useRef, useState } from 'react';
import { storyConfig } from '../config/storyConfig';
import { computeEffectiveAudioVolume } from '../utils/storyLogic';

interface MelodyStep {
  melodyHz: number;
  harmonyHz?: number;
  bassHz?: number;
  beats: number;
}

// Gentle music-box & soft piano arrangement of Happy Birthday ("Happy Birth-day to you...")
const BIRTHDAY_MELODY_STEPS: MelodyStep[] = [
  // Phrase 1: Hap-py Birth-day to you
  { melodyHz: 392.0, bassHz: 130.81, beats: 0.75 }, // G4
  { melodyHz: 392.0, beats: 0.25 }, // G4
  { melodyHz: 440.0, harmonyHz: 261.63, beats: 1.0 }, // A4
  { melodyHz: 392.0, harmonyHz: 293.66, beats: 1.0 }, // G4
  { melodyHz: 523.25, harmonyHz: 329.63, beats: 1.0 }, // C5
  { melodyHz: 493.88, bassHz: 196.0, harmonyHz: 293.66, beats: 2.0 }, // B4

  // Phrase 2: Hap-py Birth-day to you
  { melodyHz: 392.0, bassHz: 196.0, beats: 0.75 }, // G4
  { melodyHz: 392.0, beats: 0.25 }, // G4
  { melodyHz: 440.0, harmonyHz: 293.66, beats: 1.0 }, // A4
  { melodyHz: 392.0, harmonyHz: 329.63, beats: 1.0 }, // G4
  { melodyHz: 587.33, harmonyHz: 349.23, beats: 1.0 }, // D5
  { melodyHz: 523.25, bassHz: 130.81, harmonyHz: 329.63, beats: 2.0 }, // C5

  // Phrase 3: Hap-py Birth-day dear Kavi
  { melodyHz: 392.0, bassHz: 130.81, beats: 0.75 }, // G4
  { melodyHz: 392.0, beats: 0.25 }, // G4
  { melodyHz: 783.99, harmonyHz: 392.0, beats: 1.0 }, // G5
  { melodyHz: 659.25, harmonyHz: 329.63, beats: 1.0 }, // E5
  { melodyHz: 523.25, bassHz: 174.61, harmonyHz: 261.63, beats: 1.0 }, // C5
  { melodyHz: 493.88, harmonyHz: 349.23, beats: 1.0 }, // B4
  { melodyHz: 440.0, harmonyHz: 261.63, beats: 1.8 }, // A4

  // Phrase 4: Hap-py Birth-day to you
  { melodyHz: 698.46, bassHz: 174.61, beats: 0.75 }, // F5
  { melodyHz: 698.46, beats: 0.25 }, // F5
  { melodyHz: 659.25, harmonyHz: 329.63, beats: 1.0 }, // E5
  { melodyHz: 523.25, bassHz: 196.0, harmonyHz: 261.63, beats: 1.0 }, // C5
  { melodyHz: 587.33, harmonyHz: 293.66, beats: 1.0 }, // D5
  { melodyHz: 523.25, bassHz: 130.81, harmonyHz: 329.63, beats: 2.4 }, // C5
];

export interface AudioControllerState {
  isPlaying: boolean;
  volume: number;
  setVolume: (v: number) => void;
  isDucked: boolean;
  duckAudio: (duck: boolean) => void;
  togglePlay: () => void;
  playFinaleTrack: () => void;
  currentTitle: string;
}

export function useAudioController(
  activeChapter: number,
  overrides?: { customAmbientSrc?: string; customFinaleSrc?: string }
): AudioControllerState {
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthGainRef = useRef<GainNode | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const stepIdxRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(storyConfig.audio.defaultVolume);
  const [isDucked, setIsDucked] = useState(false);
  const [trackMode, setTrackMode] = useState<'ambient' | 'finale'>('ambient');

  const resolvedAmbient = overrides?.customAmbientSrc || storyConfig.audio.customAmbientSrc;
  const resolvedFinale = overrides?.customFinaleSrc || storyConfig.audio.customFinaleSrc;

  const customSrc = trackMode === 'finale' ? resolvedFinale : resolvedAmbient;
  const currentTitle =
    trackMode === 'finale'
      ? storyConfig.audio.finaleTitle
      : storyConfig.audio.ambientTitle;

  const effectiveVolume = computeEffectiveAudioVolume(
    volume,
    isDucked,
    storyConfig.audio.duckedVolume
  );

  const stopSynth = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearTimeout(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (synthCtxRef.current) {
      synthCtxRef.current.close().catch(() => {});
      synthCtxRef.current = null;
      synthGainRef.current = null;
    }
  }, []);

  const playWarmTone = (
    ctx: AudioContext,
    dest: GainNode,
    freq: number,
    durationSec: number,
    level: number,
    wave: OscillatorType
  ) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(level, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0005, now + Math.max(0.25, durationSec));

    osc.connect(env);
    env.connect(dest);
    osc.start(now);
    osc.stop(now + Math.max(0.28, durationSec + 0.04));
  };

  const startSynth = useCallback(
    (mode: 'ambient' | 'finale', targetVol: number) => {
      stopSynth();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(targetVol * 0.22, ctx.currentTime);
      masterGain.connect(ctx.destination);
      synthCtxRef.current = ctx;
      synthGainRef.current = masterGain;
      stepIdxRef.current = 0;

      const beatMs = mode === 'finale' ? 430 : 520;

      const scheduleNext = () => {
        if (!synthCtxRef.current || !synthGainRef.current) return;
        const step =
          BIRTHDAY_MELODY_STEPS[stepIdxRef.current % BIRTHDAY_MELODY_STEPS.length];
        stepIdxRef.current += 1;

        const durSec = (step.beats * beatMs) / 1000;
        // Soft crystalline music-box + warm felt piano blend
        playWarmTone(synthCtxRef.current, synthGainRef.current, step.melodyHz, durSec * 1.35, 0.55, 'sine');
        playWarmTone(synthCtxRef.current, synthGainRef.current, step.melodyHz, durSec * 0.85, 0.16, 'triangle');

        if (step.harmonyHz) {
          playWarmTone(synthCtxRef.current, synthGainRef.current, step.harmonyHz, durSec * 1.4, 0.18, 'sine');
        }
        if (step.bassHz) {
          playWarmTone(synthCtxRef.current, synthGainRef.current, step.bassHz, durSec * 1.8, 0.22, 'sine');
        }

        synthTimerRef.current = window.setTimeout(scheduleNext, step.beats * beatMs);
      };

      scheduleNext();
    },
    [stopSynth]
  );

  useEffect(() => {
    return () => {
      stopSynth();
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
        htmlAudioRef.current = null;
      }
    };
  }, [stopSynth]);

  useEffect(() => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = effectiveVolume;
    }
    if (synthGainRef.current && synthCtxRef.current) {
      synthGainRef.current.gain.setTargetAtTime(
        effectiveVolume * 0.22,
        synthCtxRef.current.currentTime,
        0.08
      );
    }
  }, [effectiveVolume]);

  useEffect(() => {
    if (activeChapter !== 5 && trackMode === 'finale') {
      setTrackMode('ambient');
      if (isPlaying && !resolvedAmbient) {
        startSynth('ambient', effectiveVolume);
      }
    }
  }, [activeChapter, trackMode, isPlaying, startSynth, effectiveVolume, resolvedAmbient]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      if (htmlAudioRef.current) htmlAudioRef.current.pause();
      stopSynth();
      setIsPlaying(false);
      return;
    }

    if (customSrc) {
      const audio = htmlAudioRef.current ?? new Audio();
      audio.loop = true;
      audio.src = customSrc;
      audio.volume = effectiveVolume;
      htmlAudioRef.current = audio;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          startSynth(trackMode, effectiveVolume);
          setIsPlaying(true);
        });
    } else {
      startSynth(trackMode, effectiveVolume);
      setIsPlaying(true);
    }
  }, [isPlaying, customSrc, effectiveVolume, stopSynth, startSynth, trackMode]);

  const playFinaleTrack = useCallback(() => {
    setTrackMode('finale');
    if (resolvedFinale) {
      const audio = htmlAudioRef.current ?? new Audio();
      audio.loop = true;
      audio.src = resolvedFinale;
      audio.volume = effectiveVolume;
      htmlAudioRef.current = audio;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          startSynth('finale', effectiveVolume);
          setIsPlaying(true);
        });
    } else {
      startSynth('finale', effectiveVolume);
      setIsPlaying(true);
    }
  }, [effectiveVolume, startSynth, resolvedFinale]);

  const duckAudio = useCallback((shouldDuck: boolean) => {
    setIsDucked(shouldDuck);
  }, []);

  return {
    isPlaying,
    volume,
    setVolume,
    isDucked,
    duckAudio,
    togglePlay,
    playFinaleTrack,
    currentTitle,
  };
}
