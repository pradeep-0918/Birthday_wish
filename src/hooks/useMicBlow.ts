import { useCallback, useEffect, useRef, useState } from 'react';
import { evaluateBlowAmplitude } from '../utils/storyLogic';

export type MicStatus = 'idle' | 'listening' | 'unsupported' | 'denied';

export function useMicBlow({ onBlowDetected }: { onBlowDetected?: () => void }) {
  const [micStatus, setMicStatus] = useState<MicStatus>('idle');
  const [blowStrength, setBlowStrength] = useState(0);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  const stopListening = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setMicStatus('idle');
    setBlowStrength(0);
  }, []);

  const startListening = useCallback(async (): Promise<boolean> => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus('unsupported');
      return false;
    }
    try {
      triggeredRef.current = false;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        setMicStatus('unsupported');
        return false;
      }
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicStatus('listening');

      let sustainedFrames = 0;
      const tick = () => {
        if (triggeredRef.current) return;
        analyser.getByteFrequencyData(data);
        const { strength, isBlowing } = evaluateBlowAmplitude(data);
        setBlowStrength(strength);

        if (isBlowing) {
          sustainedFrames += 1;
        } else {
          sustainedFrames = Math.max(0, sustainedFrames - 1);
        }

        if (sustainedFrames >= 8) {
          triggeredRef.current = true;
          stopListening();
          onBlowDetected?.();
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
      return true;
    } catch {
      setMicStatus('denied');
      return false;
    }
  }, [onBlowDetected, stopListening]);

  useEffect(() => stopListening, [stopListening]);

  return { micStatus, blowStrength, startListening, stopListening };
}
