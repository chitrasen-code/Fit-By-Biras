import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import { RetentionChart } from './components/RetentionChart';
import { InvestorDrawer } from './components/InvestorDrawer';
import { PressTicker } from './components/PressTicker';
import {
  CASE_MODELS,
  CaseMode,
  CohortMode,
  EXECUTIVE_TEAM,
  FOUNDER_PROFILE,
  REVENUE_STREAMS,
  ROUND_ALLOCATION,
  SCALE_TIERS,
  ScaleTier,
  computeScenario,
  formatCurrencyCompact,
} from './data/investorData';

import heroAthleteImg from './assets/images/hero_biras_athlete_1798134720030.jpg';
import showcaseDisciplineImg from './assets/images/showcase_discipline_1798134720787.jpg';
import showcaseStrengthImg from './assets/images/showcase_strength_1798134721048.jpg';
import showcaseMindsetImg from './assets/images/showcase_mindset_1798134722001.jpg';
import compareDayOneImg from './assets/images/compare_day_one_1798134720975.jpg';
import compareDayNinetyImg from './assets/images/compare_day_ninety_1798134721749.jpg';
import teamBirasImg from './assets/images/team_biras_founder_1798135893121.jpg';
import teamElenaImg from './assets/images/team_elena_coaching_1798135893747.jpg';
import teamDevonImg from './assets/images/team_devon_product_1798135894258.jpg';
import teamPriyaImg from './assets/images/team_priya_growth_1798135895496.jpg';

const TEAM_PORTRAITS: Record<string, string> = {
  biras: teamBirasImg,
  elena: teamElenaImg,
  devon: teamDevonImg,
  priya: teamPriyaImg,
};

gsap.registerPlugin(ScrollTrigger);

const SHOWCASE_CHAPTERS = [
  {
    src: showcaseDisciplineImg,
    alt: 'Runner climbing brutalist concrete stadium steps in crisp golden dawn sunlight',
    chapter: 'Chapter 1 · The Motivation Gap',
    tabLabel: '01. Motivation',
    title: 'Most fitness apps fail by week three.',
    sub: 'Over 80% of new members quit before day ninety—not because they lack workouts, but because raw motivation decays without structure.',
  },
  {
    src: showcaseStrengthImg,
    alt: 'Minimalist concrete and travertine strength studio with cast-iron kettlebells in morning light',
    chapter: 'Chapter 2 · Habit Architecture',
    tabLabel: '02. Habits',
    title: 'Discipline engineered as daily proof.',
    sub: 'Fit by Biras replaces overwhelming routines with adaptive sessions, 14-minute minimum floors, and short mindset reflections after every finish.',
  },
  {
    src: showcaseMindsetImg,
    alt: 'Runner tying shoes on a wet coastal track at dusk overlooking calm horizon',
    chapter: 'Chapter 3 · Shared Accountability',
    tabLabel: '03. Community',
    title: 'Small cohorts keep members showing up.',
    sub: 'Twelve-person milestone groups turn solitary willpower into steady peer momentum—compounding retention, organic referrals, and lifetime value.',
  },
];

const PLATFORM_PILLARS = [
  {
    num: '01',
    title: 'Adaptive Daily Floor',
    desc: 'Every session scales cleanly between a full 45-minute build and a 14-minute floor so momentum never breaks on busy days.',
  },
  {
    num: '02',
    title: 'Mindset & Progress Loop',
    desc: 'Post-session check-ins tie physical volume to sleep, energy, and mood—making personal improvement visible before mirror changes.',
  },
  {
    num: '03',
    title: 'Six-Week Milestone Cohorts',
    desc: 'Small accountability circles start and finish on the same cadence, creating built-in social proof and repeat cycle enrollment.',
  },
];

const CASE_ORDER: CaseMode[] = ['conservative', 'base', 'breakout'];

function SafeImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="img-fallback" role="img" aria-label={alt}>
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [cohortMode, setCohortMode] = useState<CohortMode>('cohort');
  const [caseMode, setCaseMode] = useState<CaseMode>('base');
  const [scaleTier, setScaleTier] = useState<ScaleTier>('50k');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const teamGridRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 5.5;
      targetRotX = -ny * 4.5;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        curRotX += (targetRotX - curRotX) * 0.08;
        curRotY += (targetRotY - curRotY) * 0.08;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 3) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=200%',
            pin: true,
            scrub: 0.6,
            onUpdate: (self: { progress: number }) => {
              let nextIdx = 0;
              if (self.progress >= 0.72) nextIdx = 2;
              else if (self.progress >= 0.36) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 90);
              }
            },
          },
        });

        tl.fromTo(
          frames[1],
          { clipPath: 'inset(0 0 0 100%)' },
          { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.85 },
          0.2
        );
        tl.fromTo(
          frames[2],
          { clipPath: 'inset(0 0 0 100%)' },
          { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.85 },
          1.35
        );
        tl.set({}, {}, 2.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.bento-tile', {
          y: 22,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }

      if (teamGridRef.current) {
        gsap.from('.team-reveal', {
          y: 20,
          opacity: 0,
          duration: 0.58,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: teamGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 90);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const scenario = computeScenario(caseMode, scaleTier);

  return (
    <>
      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-wordmark">
            Fit by Biras
          </a>

          <nav className="header-nav" aria-label="Primary">
            <a href="#thesis" className="nav-link">
              Thesis
            </a>
            <a href="#platform" className="nav-link">
              Platform
            </a>
            <a href="#model" className="nav-link">
              Model
            </a>
            <a href="#team" className="nav-link">
              Team
            </a>
            <a href="#round" className="nav-link">
              Round
            </a>
          </nav>

          <div className="header-action">
            <button
              type="button"
              className="btn btn-primary btn-header"
              onClick={() => setDrawerOpen(true)}
            >
              Request Deck
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split Hero + Full-Width Investor Snapshot Row */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-inner">
            <div className="hero-grid">
              <div className="hero-copy">
                <div className="hero-meta-line">
                  <span>Investor Brief</span>
                  <span aria-hidden="true">·</span>
                  <span>Fitness & Self-Improvement</span>
                  <span aria-hidden="true">·</span>
                  <span>Seed Round 2026</span>
                </div>

                <h1 className="display-headline hero-title">
                  Discipline, built for the long run.
                </h1>

                <p className="hero-sub">
                  Fit by Biras turns fleeting motivation into durable daily
                  habits—combining adaptive strength training, concise mindset
                  check-ins, and small accountability cohorts built for
                  long-term retention.
                </p>

                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-accent btn-lg"
                    onClick={() => setDrawerOpen(true)}
                  >
                    Request Investor Deck
                  </button>
                  <a href="#thesis" className="btn btn-outline btn-lg">
                    Read Thesis
                  </a>
                </div>
              </div>

              <div className="hero-stage" ref={heroStageRef}>
                <div className="hero-portrait-frame" ref={tiltWrapRef}>
                  <SafeImage
                    src={heroAthleteImg}
                    alt="Focused athlete standing in architectural studio light wearing charcoal training apparel"
                    className="hero-portrait-img"
                  />
                  <div className="hero-portrait-scrim" aria-hidden="true" />
                  <div className="hero-portrait-caption">
                    <div>
                      <div className="portrait-label">Built around consistency</div>
                      <div className="portrait-sub">
                        Strength · Daily Mindset · Cohort Accountability
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="thesis-strip" aria-label="Investor thesis snapshot">
              <div className="strip-cell">
                <span className="strip-value">$96B</span>
                <span className="strip-label">Addressable Market</span>
                <span className="strip-meta">Global digital fitness & wellness</span>
              </div>
              <div className="strip-cell">
                <span className="strip-value">18%</span>
                <span className="strip-label">Category Day-90 Avg</span>
                <span className="strip-meta">Industry retention baseline</span>
              </div>
              <div className="strip-cell">
                <span className="strip-value">64%</span>
                <span className="strip-label">Cohort Target</span>
                <span className="strip-meta">Biras Day-90 retention model</span>
              </div>
              <div className="strip-cell">
                <span className="strip-value">$1.2M</span>
                <span className="strip-label">Seed Raise Target</span>
                <span className="strip-meta">18 months operating runway</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1.5: Press & Early Mentions Logo Ticker */}
        <PressTicker />

        {/* SECTION 2: Pinned 3-Chapter Brand Thesis */}
        <section id="thesis" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport">
            <div className="showcase-frames">
              {SHOWCASE_CHAPTERS.map((stage, i) => (
                <figure
                  key={stage.tabLabel}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                >
                  <SafeImage
                    src={stage.src}
                    alt={stage.alt}
                    className="showcase-img"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
              >
                <div className="caption-chapter">
                  <span>{SHOWCASE_CHAPTERS[activeStage].chapter}</span>
                </div>
                <h2 className="caption-title">
                  {SHOWCASE_CHAPTERS[activeStage].title}
                </h2>
                <p className="caption-sub">
                  {SHOWCASE_CHAPTERS[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-tabs"
                role="tablist"
                aria-label="Investment thesis chapters"
              >
                {SHOWCASE_CHAPTERS.map((stage, i) => (
                  <button
                    key={stage.tabLabel}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`chapter-tab${activeStage === i ? ' is-active' : ''}`}
                    onClick={() => selectStage(i)}
                  >
                    {stage.tabLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Transformation Comparison Slider */}
        <section id="platform" className="transform-section">
          <div className="container transform-grid">
            <div
              className="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer">
                <SafeImage
                  src={compareDayNinetyImg}
                  alt="Chalked hands gripping a matte barbell in warm golden sunrise light after consistent training"
                  className="comparison-img"
                />
                <span className="comparison-scrim-right">
                  Day 90 · Biras System
                </span>
              </div>

              <div
                className="comparison-layer"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 340ms var(--ease-out)'
                    : 'none',
                }}
              >
                <SafeImage
                  src={compareDayOneImg}
                  alt="Quiet minimalist home workout corner in cool overcast morning light with rolled mat untouched"
                  className="comparison-img"
                />
                <span className="comparison-scrim-left">
                  Week 1 · Ad-Hoc Effort
                </span>
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 3 || splitPct >= 97 ? ' is-edge' : ''
                }`}
                role="slider"
                tabIndex={0}
                aria-label="Compare Week 1 ad-hoc effort with Day 90 guided habit system"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 340ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <polyline
                      points="9 18 3 12 9 6"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points="15 6 21 12 15 18"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="transform-copy">
              <div className="section-kicker">
                <span>Product Mechanism</span>
                <span aria-hidden="true">·</span>
                <span>Drag to Compare</span>
              </div>
              <h2 className="section-title">
                From sporadic willpower to visible rhythm.
              </h2>
              <p className="section-sub">
                Content libraries compete on volume. Fit by Biras competes on
                completion—designing every touchpoint to help members protect
                their streak on hard weeks.
              </p>

              <div
                className="seg-group transform-seg"
                role="tablist"
                aria-label="Comparison preset"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-tab${splitPct >= 96 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 96}
                  onClick={() => updateSplit(100, true)}
                >
                  Week 1 · Ad-Hoc
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-tab${splitPct > 4 && splitPct < 96 ? ' is-active' : ''}`}
                  aria-selected={splitPct > 4 && splitPct < 96}
                  onClick={() => updateSplit(50, true)}
                >
                  Split View
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-tab${splitPct <= 4 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 4}
                  onClick={() => updateSplit(0, true)}
                >
                  Day 90 · System
                </button>
              </div>

              <div className="pillar-list">
                {PLATFORM_PILLARS.map((pillar) => (
                  <div key={pillar.num} className="pillar-row">
                    <span className="pillar-num">{pillar.num}</span>
                    <div>
                      <div className="pillar-title">{pillar.title}</div>
                      <div className="pillar-desc">{pillar.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Investor Model Bento */}
        <section id="model" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <div className="section-kicker">
                <span>Business Model</span>
                <span aria-hidden="true">·</span>
                <span>Retention-Led Unit Economics</span>
              </div>
              <h2 className="section-title">
                Compounding value when members stay past day ninety.
              </h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall">
                <RetentionChart
                  mode={cohortMode}
                  onModeChange={setCohortMode}
                />
              </article>

              <article className="bento-tile bento-top">
                <p className="tile-kicker">Revenue Architecture</p>
                <h3 className="bento-title">Three stacked streams</h3>
                <div className="stream-list">
                  {REVENUE_STREAMS.map((stream) => (
                    <div key={stream.index} className="stream-row">
                      <div className="stream-top">
                        <span className="stream-name">
                          {stream.index} {stream.name}
                        </span>
                        <span className="stream-price">{stream.price}</span>
                      </div>
                      <p className="stream-note">{stream.note}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="bento-tile bento-bottom">
                <canvas
                  ref={specsCanvasRef}
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="flywheel-copy">
                  <div>
                    <p className="tile-kicker">Behavioral Loop</p>
                    <h3 className="bento-title">The habit flywheel</h3>
                    <p className="retention-summary" style={{ marginTop: 8 }}>
                      Every logged session reinforces group accountability and
                      lowers re-engagement cost to near zero.
                    </p>
                  </div>
                  <div className="flywheel-steps">
                    <span>Cue</span>
                    <span aria-hidden="true">/</span>
                    <span>Session</span>
                    <span aria-hidden="true">/</span>
                    <span>Reflection</span>
                    <span aria-hidden="true">/</span>
                    <span>Identity</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Founder & Executive Team Bios */}
        <section id="team" className="team-section">
          <div className="container" ref={teamGridRef}>
            <div className="section-header-stack">
              <div className="section-kicker">
                <span>Leadership</span>
                <span aria-hidden="true">·</span>
                <span>Fitness & Consumer Tech Operators</span>
              </div>
              <h2 className="section-title">
                Built by coaches and product leaders who know retention.
              </h2>
            </div>

            <article className="founder-feature team-reveal">
              <div className="founder-media">
                <SafeImage
                  src={TEAM_PORTRAITS[FOUNDER_PROFILE.id]}
                  alt={`${FOUNDER_PROFILE.name}, ${FOUNDER_PROFILE.title}`}
                  className="founder-img"
                />
              </div>
              <div className="founder-content">
                <div>
                  <div className="leader-meta-line">
                    <span>Founder</span>
                    <span aria-hidden="true">·</span>
                    <span>{FOUNDER_PROFILE.focus}</span>
                  </div>
                  <h3 className="founder-name">{FOUNDER_PROFILE.name}</h3>
                  <p className="founder-role">{FOUNDER_PROFILE.title}</p>
                  <p className="founder-bio">{FOUNDER_PROFILE.bio}</p>
                  <p className="founder-highlight">{FOUNDER_PROFILE.highlight}</p>
                </div>

                <div className="career-ledger" aria-label="Prior experience">
                  {FOUNDER_PROFILE.experience.map((entry) => (
                    <div key={`${entry.period}-${entry.company}`} className="career-row">
                      <span className="career-period">{entry.period}</span>
                      <span className="career-detail">
                        {entry.role} ·{' '}
                        <span className="career-company">{entry.company}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <div className="exec-grid">
              {EXECUTIVE_TEAM.map((member) => (
                <article key={member.id} className="exec-card team-reveal">
                  <div className="exec-media">
                    <SafeImage
                      src={TEAM_PORTRAITS[member.id]}
                      alt={`${member.name}, ${member.title}`}
                      className="exec-img"
                    />
                  </div>
                  <div className="exec-body">
                    <div>
                      <div className="leader-meta-line">
                        <span>{member.focus}</span>
                      </div>
                      <h3 className="exec-name">{member.name}</h3>
                      <p className="exec-role">{member.title}</p>
                      <p className="exec-bio">{member.bio}</p>
                      <p className="exec-highlight">{member.highlight}</p>
                    </div>

                    <div className="career-ledger" aria-label={`${member.name} prior roles`}>
                      {member.experience.map((entry) => (
                        <div key={`${entry.period}-${entry.company}`} className="career-row">
                          <span className="career-period">{entry.period}</span>
                          <span className="career-detail">
                            {entry.role} ·{' '}
                            <span className="career-company">{entry.company}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p className="team-note">
              Executive profiles and prior startup histories shown above are
              illustrative pitch-deck entries ready to be replaced with final
              team bios and verified credentials.
            </p>
          </div>
        </section>

        {/* SECTION 6: Interactive Capital & Growth Scenario Explorer */}
        <section id="round" className="round-section">
          <div className="container">
            <div className="section-header-stack">
              <div className="section-kicker">
                <span>Seed Round</span>
                <span aria-hidden="true">·</span>
                <span>Interactive Financial Model</span>
              </div>
              <h2 className="section-title">
                Explore the raise and unit economics.
              </h2>
            </div>

            <div className="round-grid">
              <div className="round-allocation-card">
                <div>
                  <div className="round-head-row">
                    <div>
                      <p className="tile-kicker">Target Financing</p>
                      <div className="round-target">$1.2M Seed</div>
                      <p className="round-meta-text">
                        18-month runway · Milestone to Series A readiness
                      </p>
                    </div>
                  </div>

                  <div className="allocation-list">
                    {ROUND_ALLOCATION.map((item) => (
                      <div key={item.label} className="alloc-row">
                        <div className="alloc-label-row">
                          <span className="alloc-name">{item.label}</span>
                          <span className="alloc-figure">
                            {item.pct}% · {item.amount}
                          </span>
                        </div>
                        <div className="alloc-bar-track">
                          <div
                            className="alloc-bar-fill"
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                        <span className="alloc-detail">{item.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="model-disclaimer">
                  Capital allocation reflects planned deployment for product
                  launch, initial cohort acquisition, and studio production.
                  Detailed terms are available in the investor data room.
                </p>
              </div>

              <div className="round-model-card">
                <div>
                  <div className="round-head-row">
                    <div>
                      <p className="tile-kicker">Scenario Explorer</p>
                      <h3 className="bento-title">Model member scale</h3>
                    </div>
                  </div>

                  <div className="scenario-controls">
                    <div>
                      <span className="control-block-label">
                        Retention & Margin Case
                      </span>
                      <div
                        className="scenario-btn-row"
                        role="radiogroup"
                        aria-label="Scenario case"
                      >
                        {CASE_ORDER.map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            role="radio"
                            aria-checked={caseMode === mode}
                            className={`scenario-btn${
                              caseMode === mode ? ' is-active' : ''
                            }`}
                            onClick={() => setCaseMode(mode)}
                          >
                            {CASE_MODELS[mode].label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="control-block-label">
                        Active Paying Members
                      </span>
                      <div
                        className="scenario-btn-row"
                        role="radiogroup"
                        aria-label="Active member horizon"
                      >
                        {SCALE_TIERS.map((tier) => (
                          <button
                            key={tier.id}
                            type="button"
                            role="radio"
                            aria-checked={scaleTier === tier.id}
                            className={`scenario-btn${
                              scaleTier === tier.id ? ' is-active' : ''
                            }`}
                            onClick={() => setScaleTier(tier.id)}
                          >
                            {tier.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="scenario-output-grid">
                    <div className="output-cell">
                      <span className="output-value output-value-accent">
                        {formatCurrencyCompact(scenario.arr)}
                      </span>
                      <span className="output-label">Projected ARR</span>
                    </div>
                    <div className="output-cell">
                      <span className="output-value">
                        {formatCurrencyCompact(scenario.grossProfit)}
                      </span>
                      <span className="output-label">
                        Gross Profit ({scenario.model.grossMarginPct}%)
                      </span>
                    </div>
                    <div className="output-cell">
                      <span className="output-value">
                        {scenario.ltvToCac.toFixed(1)}×
                      </span>
                      <span className="output-label">
                        LTV : CAC (${Math.round(scenario.ltv)} / ${scenario.model.cac})
                      </span>
                    </div>
                    <div className="output-cell">
                      <span className="output-value">
                        {scenario.paybackMonths.toFixed(1)} mo
                      </span>
                      <span className="output-label">
                        Payback · {scenario.model.monthlyChurnPct}% mo. churn
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="model-disclaimer">
                    Illustrative forward-looking projections modeled from target
                    subscription pricing (${scenario.model.arpu} blended ARPU)
                    and cohort attach assumptions ({scenario.model.cohortAttachPct}%).
                    Not audited historical revenue.
                  </p>
                  <div className="round-actions">
                    <button
                      type="button"
                      className="btn btn-accent btn-full"
                      onClick={() => setDrawerOpen(true)}
                    >
                      Schedule Founder Call
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand-group">
            <span className="footer-brand">Fit by Biras</span>
            <span>© 2026 Fit by Biras · Investor Relations</span>
          </div>

          <div className="footer-links">
            <a href="#thesis">Thesis</a>
            <a href="#platform">Platform</a>
            <a href="#model">Model</a>
            <a href="#team">Team</a>
            <a href="#round">Round</a>
            <button
              type="button"
              className="theme-switch-btn"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>
        </div>
      </footer>

      <InvestorDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        caseMode={caseMode}
        scaleTier={scaleTier}
      />
    </>
  );
}
