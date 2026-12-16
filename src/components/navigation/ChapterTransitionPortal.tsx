import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import type { ChapterTransitionSpec } from '../../utils/storyLogic';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import {
  playAirySwish,
  playLowBell,
  playPaperRustle,
  playShutterClick,
  playSoftFireworkPop,
  playSoftPluck,
  playSparkleChime,
  playTriangleSwell,
} from '../../utils/soundEffects';

interface ChapterTransitionPortalProps {
  spec: ChapterTransitionSpec | null;
  transitionNonce: number;
  stageElement: HTMLDivElement | null;
  onSwapChapter: () => void;
  onComplete: () => void;
}

const PETAL_SHAPES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  topPct: 8 + ((i * 19) % 82),
  size: 16 + (i % 4) * 5,
  yDrift: ((i % 5) - 2) * 34,
  color: i % 3 === 0 ? '#FFF1DC' : i % 3 === 1 ? '#F6D9A0' : '#F8DDE5',
}));

const CONVERGE_PARTICLES = Array.from({ length: 20 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 20;
  return {
    id: i,
    startX: Math.round(Math.cos(angle) * (190 + (i % 4) * 26)),
    startY: Math.round(Math.sin(angle) * (135 + (i % 3) * 22)),
    size: 4 + (i % 3) * 2,
    color: i % 2 === 0 ? '#F6D9A0' : '#F5B942',
  };
});

const BLOOM_PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 28;
  return {
    id: i,
    burstX: Math.round(Math.cos(angle) * (180 + (i % 5) * 36)),
    burstY: Math.round(Math.sin(angle) * (145 + (i % 4) * 26)) - 38,
    size: 4 + (i % 3) * 2,
    color: i % 2 === 0 ? '#F5B942' : '#F6D9A0',
  };
});

export function ChapterTransitionPortal({
  spec,
  transitionNonce,
  stageElement,
  onSwapChapter,
  onComplete,
}: ChapterTransitionPortalProps) {
  const reduced = useReducedMotionPref();
  const veilRef = useRef<HTMLDivElement | null>(null);
  const washRef = useRef<HTMLDivElement | null>(null);
  const seedRef = useRef<HTMLDivElement | null>(null);
  const petalRefs = useRef<Array<HTMLDivElement | null>>([]);
  const convergeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const bloomRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);

  const onSwapRef = useRef(onSwapChapter);
  const onCompleteRef = useRef(onComplete);
  const stageElementRef = useRef(stageElement);
  onSwapRef.current = onSwapChapter;
  onCompleteRef.current = onComplete;
  stageElementRef.current = stageElement;

  const petals = useMemo(() => PETAL_SHAPES, []);
  const convergeParticles = useMemo(() => CONVERGE_PARTICLES, []);
  const bloomParticles = useMemo(() => BLOOM_PARTICLES, []);

  useEffect(() => {
    if (!spec) return;

    if (activeTlRef.current) {
      activeTlRef.current.kill();
      activeTlRef.current = null;
    }

    const veil = veilRef.current;
    const wash = washRef.current;
    const seed = seedRef.current;
    const activePetals = petalRefs.current.filter(Boolean) as HTMLDivElement[];
    const activeConverge = convergeRefs.current.filter(Boolean) as HTMLDivElement[];
    const activeBloom = bloomRefs.current.filter(Boolean) as HTMLDivElement[];

    let didSwap = false;
    let didComplete = false;

    const clearStageProps = () => {
      const stage = stageElementRef.current;
      if (!stage) return;
      const targets = stage.querySelectorAll('[data-transition]');
      if (targets.length > 0) {
        gsap.set(targets, {
          clearProps: 'opacity,y,x,scale,rotationX,rotation,transformPerspective,transformOrigin,textShadow',
        });
      }
      gsap.set(stage, {
        clearProps: 'transform,opacity,transformPerspective,transformOrigin',
      });
    };

    const safeSwap = () => {
      if (didSwap) return;
      didSwap = true;
      onSwapRef.current();
    };

    const safeComplete = () => {
      if (didComplete) return;
      didComplete = true;
      clearStageProps();
      onCompleteRef.current();
    };

    gsap.ticker.lagSmoothing(0);

    const swapFallbackTimer = window.setTimeout(safeSwap, spec.swapDelayMs + 450);
    const completeFallbackTimer = window.setTimeout(safeComplete, spec.durationMs + 950);

    if (reduced) {
      const tl = gsap.timeline({ onComplete: safeComplete });
      activeTlRef.current = tl;
      if (veil) {
        tl.fromTo(veil, { opacity: 0 }, { opacity: 0.78, duration: 0.14, ease: 'power1.inOut' })
          .call(() => safeSwap())
          .to(veil, { opacity: 0, duration: 0.16, ease: 'power1.out' });
      } else {
        safeSwap();
        safeComplete();
      }
      return () => {
        window.clearTimeout(swapFallbackTimer);
        window.clearTimeout(completeFallbackTimer);
        tl.kill();
        activeTlRef.current = null;
      };
    }

    const tl = gsap.timeline({ onComplete: safeComplete });
    activeTlRef.current = tl;

    const resetTargets = [veil, wash, seed].filter(Boolean) as HTMLDivElement[];
    if (resetTargets.length > 0) gsap.set(resetTargets, { clearProps: 'all' });
    if (activePetals.length > 0) {
      gsap.set(activePetals, { opacity: 0, x: '-12vw', y: 0, rotation: 0, scale: 0.8 });
    }
    if (activeConverge.length > 0) {
      gsap.set(activeConverge, { opacity: 0, x: 0, y: 0, scale: 0 });
    }
    if (activeBloom.length > 0) {
      gsap.set(activeBloom, { opacity: 0, x: 0, y: 0, scale: 0 });
    }

    const queryStage = (attr: string) => {
      const stage = stageElementRef.current;
      return stage
        ? (Array.from(stage.querySelectorAll(`[data-transition="${attr}"]`)) as HTMLElement[])
        : [];
    };

    const afterMount = (fn: () => void) => {
      window.requestAnimationFrame(() => fn());
    };

    if (spec.kind === 'tribute-to-letter') {
      // CHAPTER 1 -> 2: PETAL VEIL (1.42s, cream-blush-gold veil + 16 gust petals, zero-flash envelope arrival)
      tl.call(() => playAirySwish(), [], 0);
      const welcomeText = queryStage('welcome-text');
      if (welcomeText.length > 0) {
        tl.to(welcomeText, { opacity: 0, duration: 0.24, ease: 'power2.out', force3D: true }, 0);
        tl.to(welcomeText, { y: -40, duration: 0.4, ease: 'power2.inOut', force3D: true }, 0.05);
      } else if (stageElementRef.current) {
        tl.to(stageElementRef.current, { y: -32, opacity: 0.15, duration: 0.44, ease: 'power2.inOut' }, 0);
      }
      if (veil) {
        tl.fromTo(veil, { opacity: 0 }, { opacity: 0.98, duration: 0.5, ease: 'power2.inOut' }, 0);
      }
      if (activePetals.length > 0) {
        tl.to(
          activePetals,
          {
            x: '112vw',
            y: (i: number) => petals[i]?.yDrift ?? 0,
            rotation: 165,
            scale: 1,
            duration: 0.88,
            stagger: 0.03,
            ease: 'power2.inOut',
            force3D: true,
          },
          0
        );
        tl.to(
          activePetals,
          {
            keyframes: [
              { opacity: 0.92, duration: 0.16, ease: 'power1.out' },
              { opacity: 0.92, duration: 0.48 },
              { opacity: 0, duration: 0.24, ease: 'power1.in' },
            ],
            stagger: 0.03,
          },
          0
        );
      }
      tl.call(
        () => {
          safeSwap();
          afterMount(() => {
            const env = queryStage('envelope-card');
            const target = env.length > 0 ? env : stageElementRef.current ? [stageElementRef.current] : [];
            if (target.length > 0) {
              gsap.fromTo(
                target,
                { y: 44, scale: 0.84, opacity: 0 },
                { y: 0, scale: 1, opacity: 1, duration: 0.56, ease: 'back.out(1.4)', force3D: true }
              );
            }
          });
        },
        [],
        0.58
      );
      tl.call(() => playSparkleChime(1.04), [], 0.7);
      if (veil) {
        tl.to(veil, { opacity: 0, duration: 0.68, ease: 'power2.out' }, 0.74);
      }
    } else if (spec.kind === 'letter-to-memories') {
      // CHAPTER 2 -> 3: PAPER FOLD (1.4s, real fold rotationX -78deg, polaroids drop 190px with tilts -5, +2, +6)
      tl.call(() => playPaperRustle(), [], 0);
      const foldTargets = queryStage('letter-fold-target');
      const exitTargets = foldTargets.length > 0 ? foldTargets : stageElement ? [stageElement] : [];
      if (exitTargets.length > 0) {
        gsap.set(exitTargets, { transformPerspective: 1200, transformOrigin: '50% 0%' });
        tl.to(
          exitTargets,
          { rotationX: -78, y: -70, opacity: 0, duration: 0.5, ease: 'power2.inOut' },
          0
        );
      }
      if (veil) {
        tl.fromTo(veil, { opacity: 0 }, { opacity: 0.65, duration: 0.42, ease: 'power2.inOut' }, 0.1);
      }
      tl.call(
        () => {
          safeSwap();
          afterMount(() => {
            const cards = queryStage('polaroid-drop');
            if (cards.length > 0) {
              gsap.fromTo(
                cards,
                {
                  y: -190,
                  opacity: 0,
                  rotation: (i: number) => (i % 2 === 0 ? -14 : 13),
                },
                {
                  y: 0,
                  opacity: 1,
                  rotation: (_i: number, el: Element) =>
                    Number(el.getAttribute('data-scrapbook-tilt') || 0),
                  duration: 0.58,
                  stagger: 0.08,
                  ease: 'power3.out',
                }
              );
            }
          });
        },
        [],
        0.5
      );
      tl.call(() => playSoftPluck(0), [], 0.65);
      tl.call(() => playSoftPluck(1), [], 0.75);
      tl.call(() => playSoftPluck(2), [], 0.85);
      if (veil) {
        tl.to(veil, { opacity: 0, duration: 0.55, ease: 'power2.out' }, 0.85);
      }
    } else if (spec.kind === 'memories-to-cinema') {
      // CHAPTER 3 -> 4: DARKROOM DEVELOP (1.4s, lateral exit -220/+220, developer wash 55%, play buttons back.out(2))
      const polaroids = queryStage('polaroid-drop');
      if (polaroids.length > 0) {
        tl.to(
          polaroids,
          {
            x: (i: number) => (i % 2 === 0 ? -220 : 220),
            opacity: 0,
            duration: 0.48,
            stagger: 0.05,
            ease: 'power2.inOut',
          },
          0
        );
      } else if (stageElement) {
        tl.to(stageElement, { x: -160, opacity: 0, duration: 0.48, ease: 'power2.inOut' }, 0);
      }
      tl.call(() => playTriangleSwell(), [], 0.25);
      if (wash) {
        tl.fromTo(wash, { opacity: 0 }, { opacity: 0.55, duration: 0.36, ease: 'power2.inOut' }, 0.3);
      }
      if (veil) {
        tl.fromTo(veil, { opacity: 0 }, { opacity: 0.45, duration: 0.36, ease: 'power2.inOut' }, 0.3);
      }
      tl.call(
        () => {
          safeSwap();
          afterMount(() => {
            const videoCards = queryStage('video-card');
            if (videoCards.length > 0) {
              gsap.fromTo(
                videoCards,
                { opacity: 0, y: 46, scale: 0.94 },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.7,
                  stagger: 0.075,
                  ease: 'power2.out',
                }
              );
            }
            const playBtns = queryStage('video-play-btn');
            if (playBtns.length > 0) {
              gsap.fromTo(
                playBtns,
                { scale: 0.35, opacity: 0 },
                { scale: 1, opacity: 1, delay: 0.15, duration: 0.45, ease: 'back.out(2)' }
              );
            }
          });
        },
        [],
        0.55
      );
      tl.call(() => playShutterClick(), [], 0.75);
      const washTargets = [wash, veil].filter(Boolean) as HTMLDivElement[];
      if (washTargets.length > 0) {
        tl.to(washTargets, { opacity: 0, duration: 0.68, ease: 'power2.out' }, 0.7);
      }
    } else if (spec.kind === 'cinema-to-surprise') {
      // CHAPTER 4 -> 5: TWILIGHT HUSH (1.4s, video cards sink 50px, dusk veil 60%, 20 gold particles converge inward, gift scales 0.3 -> 1)
      const videoCards = queryStage('video-card');
      if (videoCards.length > 0) {
        tl.to(
          videoCards,
          { y: 50, opacity: 0, duration: 0.48, stagger: 0.05, ease: 'power2.inOut' },
          0
        );
      } else if (stageElement) {
        tl.to(stageElement, { y: 50, opacity: 0, duration: 0.48, ease: 'power2.inOut' }, 0);
      }
      if (veil) {
        tl.fromTo(veil, { opacity: 0 }, { opacity: 0.6, duration: 0.5, ease: 'power2.inOut' }, 0);
      }
      tl.call(() => playLowBell(), [], 0.2);
      if (activeConverge.length > 0) {
        tl.fromTo(
          activeConverge,
          {
            x: (i: number) => convergeParticles[i]?.startX ?? 0,
            y: (i: number) => convergeParticles[i]?.startY ?? 0,
            scale: 0,
            opacity: 0.92,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.58,
            ease: 'power2.in',
          },
          0.4
        );
      }
      tl.call(
        () => {
          safeSwap();
          afterMount(() => {
            const giftBox = queryStage('gift-box');
            const giftHalo = queryStage('gift-halo');
            if (giftBox.length > 0) {
              gsap.fromTo(
                giftBox,
                { scale: 0.3, opacity: 0 },
                { scale: 1, opacity: 1, duration: 0.65, ease: 'back.out(1.6)' }
              );
            }
            if (giftHalo.length > 0) {
              gsap.fromTo(
                giftHalo,
                { scale: 0.2, opacity: 0 },
                { scale: 1, opacity: 1, duration: 0.72, ease: 'power2.out' }
              );
            }
          });
        },
        [],
        0.55
      );
      tl.call(() => playSparkleChime(1.08), [], 0.65);
      if (veil) {
        tl.to(veil, { opacity: 0, duration: 0.58, ease: 'power2.out' }, 0.8);
      }
      if (activeConverge.length > 0) {
        tl.to(activeConverge, { opacity: 0, duration: 0.28, ease: 'power1.out' }, 1.1);
      }
    } else if (spec.kind === 'surprise-to-finale') {
      // CHAPTER 5 -> 6: GOLDEN BLOOM (1.6s, bow lifts -46px rot -16, lid lifts -64px rot -9, 28 particles burst outward, words rise 30px)
      const bow = queryStage('gift-bow');
      const lid = queryStage('gift-lid');
      const box = queryStage('gift-box');
      if (bow.length > 0) {
        tl.to(bow, { y: -46, rotation: -16, opacity: 0, duration: 0.36, ease: 'power2.out' }, 0);
      }
      if (lid.length > 0) {
        tl.to(lid, { y: -64, rotation: -9, opacity: 0, duration: 0.4, ease: 'power2.out' }, 0.1);
      }
      tl.call(() => playSparkleChime(1.16), [], 0.2);
      if (activeBloom.length > 0) {
        tl.fromTo(
          activeBloom,
          { x: 0, y: 0, scale: 0, opacity: 1 },
          {
            x: (i: number) => bloomParticles[i]?.burstX ?? 0,
            y: (i: number) => bloomParticles[i]?.burstY ?? 0,
            scale: 1.4,
            opacity: 0,
            duration: 0.88,
            stagger: 0.025,
            ease: 'power2.out',
          },
          0.2
        );
      }
      if (box.length > 0) {
        tl.to(box, { y: 30, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.4);
      }
      if (veil) {
        tl.fromTo(veil, { opacity: 0 }, { opacity: 0.62, duration: 0.42, ease: 'power2.inOut' }, 0.2);
      }
      tl.call(
        () => {
          safeSwap();
          afterMount(() => {
            const words = queryStage('finale-word');
            if (words.length > 0) {
              gsap.fromTo(
                words,
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.62, stagger: 0.12, ease: 'power3.out' }
              );
            }
          });
        },
        [],
        0.6
      );
      tl.call(() => playSoftFireworkPop(), [], 0.64);
      if (veil) {
        tl.to(veil, { opacity: 0, duration: 0.76, ease: 'power2.out' }, 0.8);
      }
      tl.call(() => {
        playSoftFireworkPop();
        playSparkleChime(1.06);
      }, [], 0.85);
    } else if (spec.kind === 'finale-to-tribute') {
      // CHAPTER 6 -> 1: SEED OF LIGHT (1.9s, contracts 0.55, night veil 85%, seed 0 -> 1 -> 1.3 breath -> bloom scale 34)
      tl.call(() => playLowBell(), [], 0);
      const finaleScene = queryStage('finale-scene');
      const exitTarget = finaleScene.length > 0 ? finaleScene : stageElement ? [stageElement] : [];
      if (exitTarget.length > 0) {
        tl.to(exitTarget, { scale: 0.55, opacity: 0, duration: 0.54, ease: 'power2.in' }, 0);
      }
      if (veil) {
        tl.fromTo(veil, { opacity: 0 }, { opacity: 0.85, duration: 0.46, ease: 'power2.inOut' }, 0.1);
      }
      if (seed) {
        tl.fromTo(seed, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, ease: 'power2.out' }, 0.5);
        tl.to(seed, { scale: 1.3, duration: 0.25, ease: 'sine.inOut' }, 0.9);
        tl.to(seed, { scale: 34, opacity: 0, duration: 0.64, ease: 'power2.out' }, 1.15);
      }
      tl.call(
        () => {
          safeSwap();
          afterMount(() => {
            const welcome = queryStage('welcome-text');
            if (welcome.length > 0) {
              gsap.fromTo(
                welcome,
                { y: 26, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.58, ease: 'power2.out' }
              );
            }
          });
        },
        [],
        1.2
      );
      tl.call(() => playSparkleChime(1.06), [], 1.26);
      if (veil) {
        tl.to(veil, { opacity: 0, duration: 0.58, ease: 'power2.out' }, 1.3);
      }
    } else {
      // Clean smooth soft-warp for direct nav jumps
      if (stageElement) {
        tl.to(stageElement, { opacity: 0, y: -14, duration: 0.34, ease: 'power2.in' }, 0);
      }
      if (veil) {
        tl.fromTo(veil, { opacity: 0 }, { opacity: 0.85, duration: 0.36, ease: 'power2.inOut' }, 0);
      }
      tl.call(() => safeSwap(), [], 0.38);
      if (stageElement) {
        tl.set(stageElement, { y: 18, opacity: 0 }, 0.4);
        tl.to(stageElement, { y: 0, opacity: 1, duration: 0.44, ease: 'power2.out' }, 0.42);
      }
      if (veil) {
        tl.to(veil, { opacity: 0, duration: 0.44, ease: 'power2.out' }, 0.42);
      }
    }

    return () => {
      window.clearTimeout(swapFallbackTimer);
      window.clearTimeout(completeFallbackTimer);
      tl.kill();
      activeTlRef.current = null;
    };
  }, [spec, transitionNonce, reduced, petals, convergeParticles, bloomParticles]);

  if (!spec) return null;

  return (
    <div
      key={transitionNonce}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Single GPU-Composited Transition Veil Layer Owning Every Swap */}
      <div
        ref={veilRef}
        style={{ background: spec.surfaceGradient, opacity: 0 }}
        className="absolute inset-0 will-change-[opacity]"
      />

      {/* Translucent Developer Fluid Wash for Darkroom Develop */}
      <div
        ref={washRef}
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(232,221,245,0.65) 0%, rgba(217,221,246,0.42) 55%, rgba(185,166,217,0.22) 85%)',
          opacity: 0,
        }}
        className="absolute inset-0 mix-blend-screen will-change-[opacity]"
      />

      {/* 16 Sweeping Petals for Petal Veil */}
      {spec.kind === 'tribute-to-letter' &&
        petals.map((p, idx) => (
          <div
            key={p.id}
            ref={(el) => {
              petalRefs.current[idx] = el;
            }}
            style={{
              top: `${p.topPct}%`,
              left: 0,
              width: `${p.size}px`,
              height: `${Math.round(p.size * 0.68)}px`,
              backgroundColor: p.color,
              borderRadius: '80% 10% 80% 10%',
              opacity: 0,
            }}
            className="absolute will-change-transform"
          />
        ))}

      {/* 20 Converging Gold Particles for Twilight Hush */}
      {spec.kind === 'cinema-to-surprise' &&
        convergeParticles.map((pt, idx) => (
          <div
            key={pt.id}
            ref={(el) => {
              convergeRefs.current[idx] = el;
            }}
            style={{
              left: '50%',
              top: '50%',
              width: `${pt.size}px`,
              height: `${pt.size}px`,
              marginLeft: `-${pt.size / 2}px`,
              marginTop: `-${pt.size / 2}px`,
              backgroundColor: pt.color,
              boxShadow: '0 0 10px rgba(246, 217, 160, 0.9)',
              opacity: 0,
            }}
            className="absolute rounded-full"
          />
        ))}

      {/* 28 Outward Burst Gold Particles for Golden Bloom */}
      {spec.kind === 'surprise-to-finale' &&
        bloomParticles.map((pt, idx) => (
          <div
            key={pt.id}
            ref={(el) => {
              bloomRefs.current[idx] = el;
            }}
            style={{
              left: '50%',
              top: '50%',
              width: `${pt.size}px`,
              height: `${pt.size}px`,
              marginLeft: `-${pt.size / 2}px`,
              marginTop: `-${pt.size / 2}px`,
              backgroundColor: pt.color,
              boxShadow: '0 0 12px rgba(245, 185, 66, 0.95)',
              opacity: 0,
            }}
            className="absolute rounded-full"
          />
        ))}

      {/* 14px Gold-White Seed of Light for Replay Loop */}
      {spec.kind === 'finale-to-tribute' && (
        <div
          ref={seedRef}
          style={{
            left: '50%',
            top: '50%',
            width: '14px',
            height: '14px',
            marginLeft: '-7px',
            marginTop: '-7px',
            background: 'radial-gradient(circle, #FFFFFF 0%, #F6D9A0 55%, rgba(245,185,66,0) 100%)',
            boxShadow: '0 0 28px 10px rgba(246, 217, 160, 0.85)',
            opacity: 0,
          }}
          className="absolute rounded-full"
        />
      )}
    </div>
  );
}
