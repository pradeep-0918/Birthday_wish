import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import { storyConfig } from '../config/storyConfig';
import { HeirloomEnvelopeFace } from '../components/letter/HeirloomEnvelopeFace';
import { WaxSealButton } from '../components/shared/WaxSealButton';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { splitIntoSentences } from '../utils/storyLogic';
import { playPaperRustle, playWaxCrack } from '../utils/soundEffects';

interface FlatSentence {
  paragraphIndex: number;
  sentenceIndex: number;
  globalIndex: number;
  text: string;
}

export default function Chapter02({ onNext }: { onNext: () => void }) {
  const c = storyConfig.chapter02;
  const pages = c.letter.pages;
  const reduced = useReducedMotionPref();

  const [opened, setOpened] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [revealedLines, setRevealedLines] = useState(1);
  const [paused, setPaused] = useState(false);
  const [deskFailed, setDeskFailed] = useState(false);

  const envelopeStageRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);

  // Flatten each page's paragraphs into readable sentence chunks for smooth progressive reveal
  const pagedSentences = useMemo(() => {
    return pages.map((page) => {
      const items: FlatSentence[] = [];
      let globalIndex = 0;
      page.paragraphs.forEach((para, pIdx) => {
        const chunks = splitIntoSentences(para);
        chunks.forEach((chunk, sIdx) => {
          items.push({
            paragraphIndex: pIdx,
            sentenceIndex: sIdx,
            globalIndex,
            text: chunk,
          });
          globalIndex += 1;
        });
      });
      return items;
    });
  }, [pages]);

  const pageLineCounts = useMemo(
    () => pagedSentences.map((list) => list.length),
    [pagedSentences]
  );

  const activeSentences = pagedSentences[pageIndex] || [];
  const totalLinesOnPage = activeSentences.length;
  const isPageComplete = revealedLines >= totalLinesOnPage;
  const isFinalPage = pageIndex >= pages.length - 1;
  const isLetterComplete = isFinalPage && isPageComplete;

  // Envelope arrival is driven cleanly by Petal Veil transition without double-animating

  // Gentle progressive line-by-line reading timer (page waits for the reader to turn manually)
  useEffect(() => {
    if (!opened || paused || reduced) return;
    if (isPageComplete) return;

    const timer = window.setTimeout(() => {
      setRevealedLines((prev) => Math.min(totalLinesOnPage, prev + 1));
    }, 2150);

    return () => window.clearTimeout(timer);
  }, [opened, paused, reduced, revealedLines, isPageComplete, totalLinesOnPage]);

  const handleOpenLetter = () => {
    if (opened) return;
    if (!reduced) {
      playWaxCrack();
      window.setTimeout(() => playPaperRustle(), 220);
    }

    if (!reduced && sealRef.current && flapRef.current) {
      const tl = gsap.timeline();
      tl.to(sealRef.current, {
        scale: 1.25,
        rotation: -18,
        opacity: 0,
        duration: 0.34,
        ease: 'power2.out',
      }).to(
        flapRef.current,
        {
          rotateX: 175,
          duration: 0.52,
          ease: 'power2.inOut',
        },
        '-=0.14'
      );

      window.setTimeout(() => {
        setOpened(true);
        setPageIndex(0);
        setRevealedLines(1);
        setPaused(false);
      }, 420);
    } else {
      setOpened(true);
      setPageIndex(0);
      setRevealedLines(reduced ? totalLinesOnPage : 1);
    }
  };

  const handleReset = () => {
    if (!reduced) playPaperRustle();
    setOpened(false);
    setPageIndex(0);
    setRevealedLines(1);
    setPaused(false);
    if (sealRef.current && flapRef.current) {
      gsap.set(sealRef.current, { scale: 1, rotation: 0, opacity: 1 });
      gsap.set(flapRef.current, { rotateX: 0 });
    }
  };

  const handleShowFullPage = () => {
    if (!reduced) playPaperRustle();
    setRevealedLines(totalLinesOnPage);
  };

  const goToPage = (targetIdx: number) => {
    const safe = Math.min(pages.length - 1, Math.max(0, targetIdx));
    if (!reduced) playPaperRustle();
    setPageIndex(safe);
    setRevealedLines(reduced ? (pageLineCounts[safe] || 1) : 1);
    setPaused(false);
  };

  const currentPage = pages[pageIndex];

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-transparent text-[#3D1120] flex flex-col justify-between">
      {/* Sunlit Editorial Writing Sanctuary Backdrop */}
      {!deskFailed ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src={storyConfig.sceneAssets.ch02Desk}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setDeskFailed(true)}
            className="h-full w-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(252,248,240,0.62)_0%,rgba(250,242,229,0.34)_60%,rgba(241,226,204,0.58)_100%)]" />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#FAF4E9_0%,#EFE1CA_100%)]"
        />
      )}

      {/* Main Centered Reading Stage */}
      <div className="relative z-20 mx-auto flex w-full max-w-[980px] flex-1 flex-col items-center justify-center px-4 sm:px-8 pt-24 pb-12">
        {!opened ? (
          /* Stage 1: Heirloom Correspondence Folio Centered on Sunlit Desk */
          <div
            ref={envelopeStageRef}
            data-transition="envelope-card"
            className="w-full max-w-[560px] flex flex-col items-center space-y-6 sm:space-y-7 will-change-[transform,opacity]"
          >
            <div className="text-center space-y-2">
              <h1 className="font-display italic text-4xl sm:text-6xl font-semibold text-[#3D1120] [text-wrap:balance]">
                {c.titleLine1} {c.titleLine2}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleOpenLetter}
              aria-label="Break wax seal and open envelope"
              data-transition="letter-fold-target"
              className="group relative block w-full max-w-[520px] text-left transition-transform duration-300 cursor-pointer hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8F1D2C] rounded-[10px]"
            >
              <HeirloomEnvelopeFace
                opened={opened}
                envelopeTag={c.envelopeTag}
                flapRef={flapRef}
                sealRef={sealRef}
              />
            </button>

            <WaxSealButton variant="scalloped" icon="mail" onClick={handleOpenLetter}>
              {c.ctaLabel}
            </WaxSealButton>
          </div>
        ) : (
          /* Stage 2: Generous Unfolded Paper Reading Surface */
          <div data-transition="letter-fold-target" className="perspective-3d w-full max-w-[780px]">
          <motion.div
            initial={reduced ? false : { y: 40, scale: 0.94, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="w-full"
          >
            {/* Unboxed Clean Reading Controls Bar Above Sheet */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-4">
                <span className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#8F1D2C] font-medium">
                  {currentPage?.title} · {pageIndex + 1} of {pages.length}
                </span>

                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="inline-flex items-center gap-1.5 font-ui text-[11px] uppercase tracking-[0.16em] text-[#5A1E30] hover:text-[#8F1D2C] cursor-pointer"
                >
                  {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span>{paused ? 'Resume' : 'Pause'}</span>
                </button>

                {!isPageComplete && (
                  <button
                    type="button"
                    onClick={handleShowFullPage}
                    className="inline-flex items-center gap-1.5 font-ui text-[11px] uppercase tracking-[0.16em] text-[#8A6B54] hover:text-[#3D1120] cursor-pointer"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    <span>Show Full Page</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 font-ui text-[10px] uppercase tracking-[0.16em] text-[#8A6B54] hover:text-[#3D1120] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Refold Envelope</span>
              </button>
            </div>

            {/* Artisanal Cotton-Vellum Letter Sheet With 3D Page-Turn Animation */}
            <AnimatePresence mode="wait">
              <motion.article
                key={`letter-page-${pageIndex}`}
                initial={reduced ? false : { rotateY: -18, opacity: 0, x: 24 }}
                animate={{ rotateY: 0, opacity: 1, x: 0 }}
                exit={reduced ? undefined : { rotateY: 22, opacity: 0, x: -24 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="paper-grain relative rounded-[6px] border border-[#D4B687]/80 bg-gradient-to-b from-[#FFFDF8] via-[#FCF6EA] to-[#F7ECDA] px-6 py-9 sm:px-14 sm:py-12 shadow-[0_28px_72px_rgba(40,14,18,0.2)]"
              >
                {/* Delicate Inner Gold Editorial Framing */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[10px] rounded-[3px] border border-[#C39A56]/28"
                />

                {/* Quiet Botanical Flourish Crest Above Salutation */}
                <div className="mb-6 flex items-baseline justify-between border-b border-[#C39A56]/35 pb-4">
                  <span className="font-hand text-3xl sm:text-4xl text-[#3D1120]">
                    {pageIndex === 0 ? c.letter.salutation : 'Continuing…'}
                  </span>
                  <span className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#8A6B54] tabular-nums">
                    {currentPage?.title}
                  </span>
                </div>

                {/* Spacious, Readable Progressive Sentences */}
                <div className="space-y-6 font-body text-[16.5px] sm:text-[18.5px] leading-[1.85] text-[#2E0E17]">
                  {currentPage?.paragraphs.map((_para, pIdx) => {
                    const sentencesInPara = activeSentences.filter((s) => s.paragraphIndex === pIdx);
                    const hasAnyVisible = sentencesInPara.some((s) => s.globalIndex < revealedLines);
                    if (!hasAnyVisible && !reduced) {
                      return (
                        <p key={pIdx} className="opacity-0 select-none" aria-hidden="true">
                          {sentencesInPara.map((s) => s.text).join(' ')}
                        </p>
                      );
                    }

                    const isHighlightedParagraph = pIdx === currentPage.highlightIndex;

                    return (
                      <p
                        key={pIdx}
                        className={
                          isHighlightedParagraph
                            ? 'rounded-[6px] bg-[#F4E3C5]/45 px-5 py-3 -mx-5 transition-colors duration-500'
                            : undefined
                        }
                      >
                        {sentencesInPara.map((s) => {
                          const visible = reduced || s.globalIndex < revealedLines;
                          const isNewest = !reduced && s.globalIndex === revealedLines - 1;
                          return (
                            <motion.span
                              key={s.globalIndex}
                              initial={reduced ? false : { opacity: 0, y: 6 }}
                              animate={visible ? { opacity: 1, y: 0 } : { opacity: 0 }}
                              transition={{ duration: 0.5, ease: 'easeOut' }}
                              className={`mr-1.5 inline transition-colors duration-700 ${
                                isNewest ? 'text-[#21070F]' : 'text-[#3D1120]/90'
                              }`}
                            >
                              {s.text}
                              {isNewest && !isPageComplete && (
                                <span
                                  aria-hidden="true"
                                  className="ml-1 inline-block h-4 w-[1.5px] align-middle bg-[#8F1D2C] animate-pulse"
                                />
                              )}
                            </motion.span>
                          );
                        })}
                      </p>
                    );
                  })}
                </div>

                {/* Reader-Controlled Next Page Trigger Once Current Page Is Read */}
                {isPageComplete && !isFinalPage && (
                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="mt-8 flex items-center justify-between gap-4 border-t border-[#C39A56]/30 pt-5"
                  >
                    <span className="font-hand text-xl text-[#8A6B54]">
                      Take your time reading…
                    </span>
                    <button
                      type="button"
                      onClick={() => goToPage(pageIndex + 1)}
                      className="group inline-flex items-center gap-2.5 rounded-full bg-[#3D1120] px-6 py-2.5 font-ui text-xs uppercase tracking-[0.16em] text-[#FFF4E9] shadow-md hover:bg-[#5B1422] transition cursor-pointer"
                    >
                      <span>Next Page</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#F7C86E] transition-transform group-hover:translate-x-1" />
                    </button>
                  </motion.div>
                )}

                {/* Sign-off Moment on Final Page Completion */}
                {isFinalPage && (
                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: 10 }}
                    animate={isLetterComplete ? { opacity: 1, y: 0 } : { opacity: 0.25 }}
                    transition={{ duration: 0.6 }}
                    className="mt-10 border-t border-[#C39A56]/35 pt-6 text-right"
                  >
                    <p className="font-hand text-2xl text-[#5A1E30]">{c.letter.signOff}</p>
                    <p className="font-script text-4xl text-[#3D1120] mt-1">{c.letter.sender}</p>
                  </motion.div>
                )}
              </motion.article>
            </AnimatePresence>

            {/* Clear Manual Page / Continue Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 px-1">
              <div className="flex items-center gap-4">
                {pageIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => goToPage(pageIndex - 1)}
                    className="inline-flex items-center gap-1.5 font-ui text-xs uppercase tracking-[0.16em] text-[#5A1E30] hover:text-[#3D1120] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Previous Page</span>
                  </button>
                )}

                {!isFinalPage && (
                  <button
                    type="button"
                    onClick={() => goToPage(pageIndex + 1)}
                    className="inline-flex items-center gap-2 border border-[#3D1120]/35 bg-[#FFFBF4] px-5 py-2.5 font-ui text-xs uppercase tracking-[0.16em] text-[#3D1120] hover:bg-[#F5E7CE] transition cursor-pointer"
                  >
                    <span>Turn to Page II</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onNext}
                className="group inline-flex items-center gap-3 bg-[#3D1120] px-7 py-3.5 font-body text-sm sm:text-base text-[#FFF4E9] shadow-xl hover:bg-[#5B1422] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56]"
              >
                <span>Continue to Our Memories</span>
                <ArrowRight className="h-4 w-4 text-[#F7C86E] transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
