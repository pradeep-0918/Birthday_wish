import { useEffect, useRef } from 'react';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

type BurstStyle = 'willow' | 'chrysanthemum' | 'peony' | 'doubleRing';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  style: BurstStyle;
  palette: [string, string];
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  color: string;
  size: number;
  twinkle: boolean;
  prevX: number;
  prevY: number;
}

const PALETTES: Array<[string, string]> = [
  ['#FFF1A8', '#FFAE33'], // Diwali Golden Marigold
  ['#FFD1E6', '#FF4D8D'], // Festive Rose Magenta
  ['#B8FFF9', '#38BDF8'], // Peacock Sky Cyan
  ['#C4FFC4', '#FFD166'], // Emerald & Warm Gold
  ['#EAD1FF', '#C77DFF'], // Royal Amethyst
  ['#FFE0B5', '#FF784F'], // Warm Vermilion Coral
];

export interface ManualBurstRequest {
  xPct: number;
  yPct: number;
  nonce: number;
}

export function FireworksCanvas({
  active,
  burstTrigger,
  manualBurst = null,
}: {
  active: boolean;
  burstTrigger: number;
  manualBurst?: ManualBurstRequest | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const triggerAtRef = useRef<((xPct: number, yPct: number) => void) | null>(null);
  const reduced = useReducedMotionPref();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced || !active) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let alive = true;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const MAX_SPARKS = 480;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const pushSpark = (spark: Spark) => {
      if (sparks.length >= MAX_SPARKS) {
        sparks.shift();
      }
      sparks.push(spark);
    };

    const explode = (
      cx: number,
      cy: number,
      style: BurstStyle,
      palette: [string, string]
    ) => {
      // Soft glowing flash halo at burst core
      pushSpark({
        x: cx,
        y: cy,
        prevX: cx,
        prevY: cy,
        vx: 0,
        vy: 0,
        alpha: 0.9,
        decay: 0.08,
        gravity: 0,
        drag: 1,
        color: palette[0],
        size: 7.5,
        twinkle: false,
      });

      if (style === 'doubleRing') {
        const outerCount = 46;
        const innerCount = 26;
        const innerPalette = PALETTES[(PALETTES.indexOf(palette) + 2) % PALETTES.length];
        for (let i = 0; i < outerCount; i++) {
          const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.1;
          const speed = 3.2 + Math.random() * 1.6;
          pushSpark({
            x: cx,
            y: cy,
            prevX: cx,
            prevY: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.0095 + Math.random() * 0.0045,
            gravity: 0.036,
            drag: 0.972,
            color: i % 2 === 0 ? palette[0] : palette[1],
            size: 2.1 + Math.random() * 1.2,
            twinkle: i % 3 === 0,
          });
        }
        for (let i = 0; i < innerCount; i++) {
          const angle = (Math.PI * 2 * i) / innerCount + (Math.random() - 0.5) * 0.14;
          const speed = 1.65 + Math.random() * 0.95;
          pushSpark({
            x: cx,
            y: cy,
            prevX: cx,
            prevY: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.012 + Math.random() * 0.005,
            gravity: 0.028,
            drag: 0.97,
            color: i % 2 === 0 ? innerPalette[0] : innerPalette[1],
            size: 1.85 + Math.random() * 1.0,
            twinkle: true,
          });
        }
      } else {
        const count =
          style === 'willow' ? 62 : style === 'chrysanthemum' ? 74 : 58;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed =
            style === 'willow'
              ? 1.7 + Math.random() * 2.8
              : style === 'chrysanthemum'
              ? 2.6 + Math.random() * 3.8
              : 2.1 + Math.random() * 3.2;

          pushSpark({
            x: cx,
            y: cy,
            prevX: cx,
            prevY: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay:
              style === 'willow'
                ? 0.0075 + Math.random() * 0.0035
                : 0.0105 + Math.random() * 0.005,
            gravity: style === 'willow' ? 0.052 : 0.032,
            drag: style === 'chrysanthemum' ? 0.968 : 0.978,
            color: i % 3 === 0 ? palette[0] : palette[1],
            size:
              style === 'peony'
                ? 2.2 + Math.random() * 1.4
                : 1.8 + Math.random() * 1.2,
            twinkle: (style === 'peony' || style === 'willow') && i % 3 === 0,
          });
        }
      }

      if (!raf) raf = requestAnimationFrame(render);
    };

    const launchRocket = (
      xRatio: number,
      yTargetRatio: number,
      style: BurstStyle,
      paletteIdx: number
    ) => {
      if (!canvas.width || !canvas.height) return;
      const startX = canvas.width * xRatio;
      const startY = canvas.height + 6;
      const targetY = canvas.height * yTargetRatio;
      const travelDistance = Math.max(140, startY - targetY);
      // Initial upward velocity calibrated so Diwali sky-shot rises swiftly from the bottom edge
      const initialVy = -Math.max(8.8, Math.min(17.5, travelDistance * 0.0235));
      const driftX = (0.5 - xRatio) * 0.45 + (Math.random() - 0.5) * 0.65;

      rockets.push({
        x: startX,
        y: startY,
        vx: driftX,
        vy: initialVy,
        targetY,
        style,
        palette: PALETTES[paletteIdx % PALETTES.length],
        trail: [],
      });
      if (!raf) raf = requestAnimationFrame(render);
    };

    const render = () => {
      if (!alive) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 14) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        // Maintain at least -2.6 px/frame upward thrust so every rocket cleanly hits apex
        r.vy = Math.min(-2.6, r.vy * 0.988);

        // Emit sizzling golden sparkler embers off the rocket tail
        for (let t = 0; t < 2; t++) {
          if (Math.random() > 0.25) {
            pushSpark({
              x: r.x + (Math.random() - 0.5) * 3.2,
              y: r.y + 3,
              prevX: r.x,
              prevY: r.y,
              vx: (Math.random() - 0.5) * 1.15,
              vy: 1.0 + Math.random() * 1.6,
              alpha: 0.95,
              decay: 0.042 + Math.random() * 0.028,
              gravity: 0.048,
              drag: 0.96,
              color: Math.random() > 0.35 ? '#FFD166' : r.palette[1],
              size: 1.4 + Math.random() * 0.7,
              twinkle: true,
            });
          }
        }

        // Outer tinted comet tail
        ctx.strokeStyle = r.palette[1];
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        // Bright warm core streak
        ctx.strokeStyle = '#FFF7D6';
        ctx.globalAlpha = 0.98;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        const coreSlice = r.trail.slice(-7);
        coreSlice.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        // Rocket tip ember glow
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        if (r.y <= r.targetY) {
          explode(r.x, r.y, r.style, r.palette);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle ? (Math.random() > 0.28 ? 1 : 0.35) : 1;
        ctx.globalAlpha = Math.max(0, s.alpha * flicker);

        if (s.vx === 0 && s.vy === 0) {
          // Burst core halo flash
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 1.4, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (rockets.length > 0 || sparks.length > 0) {
        raf = requestAnimationFrame(render);
      } else {
        raf = 0;
      }
    };

    const styles: BurstStyle[] = [
      'chrysanthemum',
      'doubleRing',
      'willow',
      'peony',
    ];

    triggerAtRef.current = (xPct: number, yPct: number) => {
      const idx = Math.floor(Math.random() * PALETTES.length);
      const style = styles[Math.floor(Math.random() * styles.length)];
      explode(canvas.width * xPct, canvas.height * yPct, style, PALETTES[idx]);
    };

    const timers: number[] = [];

    // Initial celebratory Diwali bottom-up sky-shot salvo
    const openingSalvo = [
      { delay: 80, x: 0.16, y: 0.23, style: 'doubleRing' as BurstStyle, pal: 0 },
      { delay: 320, x: 0.84, y: 0.21, style: 'chrysanthemum' as BurstStyle, pal: 1 },
      { delay: 780, x: 0.5, y: 0.14, style: 'willow' as BurstStyle, pal: 2 },
      { delay: 1220, x: 0.24, y: 0.30, style: 'peony' as BurstStyle, pal: 3 },
    ];

    openingSalvo.forEach((item) => {
      timers.push(
        window.setTimeout(() => {
          launchRocket(item.x, item.y, item.style, item.pal);
        }, item.delay)
      );
    });

    // Continuous gentle festival sky-shots launching from the bottom edge
    let shotStep = 0;
    const skyZones = [
      { xMin: 0.09, xMax: 0.27, yMin: 0.18, yMax: 0.36 }, // Left canopy
      { xMin: 0.73, xMax: 0.91, yMin: 0.18, yMax: 0.36 }, // Right canopy
      { xMin: 0.34, xMax: 0.66, yMin: 0.09, yMax: 0.18 }, // High overhead crown
    ];

    const launchLoop = window.setInterval(() => {
      if (document.hidden) return;
      const zone = skyZones[shotStep % skyZones.length];
      const x = zone.xMin + Math.random() * (zone.xMax - zone.xMin);
      const y = zone.yMin + Math.random() * (zone.yMax - zone.yMin);
      const style = styles[shotStep % styles.length];
      const pal = shotStep % PALETTES.length;
      launchRocket(x, y, style, pal);

      // Every third beat, launch a delicate companion sky-shot on the opposite side
      if (shotStep % 3 === 1) {
        const pairZone = skyZones[(shotStep + 1) % 2];
        timers.push(
          window.setTimeout(() => {
            if (!alive || document.hidden) return;
            launchRocket(
              pairZone.xMin + Math.random() * (pairZone.xMax - pairZone.xMin),
              pairZone.yMin + Math.random() * (pairZone.yMax - pairZone.yMin),
              styles[(shotStep + 2) % styles.length],
              (pal + 3) % PALETTES.length
            );
          }, 360)
        );
      }

      shotStep += 1;
    }, 1750);

    return () => {
      alive = false;
      triggerAtRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      window.clearInterval(launchLoop);
      window.removeEventListener('resize', resize);
    };
  }, [active, burstTrigger, reduced]);

  useEffect(() => {
    if (!manualBurst || !triggerAtRef.current) return;
    triggerAtRef.current(manualBurst.xPct, manualBurst.yPct);
  }, [manualBurst]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="fireworks-canvas"
      data-active={active ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-10"
    />
  );
}
