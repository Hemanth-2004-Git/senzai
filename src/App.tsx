import { motion, useReducedMotion, useScroll, useTransform, MotionConfig, AnimatePresence } from 'framer-motion';
import React, { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './index.css';
import img2 from './assets/img2.png';
import img3 from './assets/img3.png';
import img4 from './assets/img4.svg';
import whyTruth from './assets/why-truth.svg';
import whyContext from './assets/why-context.svg';
import whyGovernance from './assets/why-governance.svg';

const AiOpportunityRadar = React.lazy(() => import('./components/AiOpportunityRadar').then(m => ({ default: m.AiOpportunityRadar })));
const TestimonialsSlider = React.lazy(() => import('./components/TestimonialsSlider').then(m => ({ default: m.TestimonialsSlider })));
const AiOperatingLoop = React.lazy(() => import('./components/AiOperatingLoop').then(m => ({ default: m.AiOperatingLoop })));
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]; // Premium cinematic ease

const GlobalAmbientSystem = () => {
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    let rafId: number;
    let lastX = 0;
    let lastY = 0;
    let ticking = false;

    const updatePosition = () => {
      if (ref.current) {
        ref.current.style.setProperty('--mouse-x', `${lastX}px`);
        ref.current.style.setProperty('--mouse-y', `${lastY}px`);
      }
      ticking = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!ticking) {
        rafId = requestAnimationFrame(updatePosition);
        ticking = true;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={ref} className="global-ambient-system">
      <div className="ambient-mesh-gradient"></div>
      <div className="ambient-noise-overlay"></div>
      <div className="ambient-mouse-glow"></div>
    </div>
  );
};


const VIEWPORT_ONCE = { once: true as const, amount: 0.15 as const, margin: '0px 0px -12% 0px' as const };

const DecideCardSwitcher = ({ cards, activeIndex }: { cards: any[], activeIndex?: number }) => {
  const [internalIndex, setInternalIndex] = useState(0);
  
  const currentIndex = activeIndex !== undefined ? activeIndex : internalIndex;
  
  useEffect(() => {
    if (activeIndex !== undefined) return;
    const timer = setInterval(() => {
      setInternalIndex((prev) => (prev + 1) % cards.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [cards.length, activeIndex]);

  return (
    <div className="decide-card-switcher">
      <div className="decide-card-main">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20, filter: 'blur(8px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: -20, filter: 'blur(8px)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="decide-card"
          >
            <div className="decide-card-header">
              <span className="decide-card-num">{cards[currentIndex].id}</span>
              <strong className="decide-card-title">{cards[currentIndex].title}</strong>
            </div>
            <p className="decide-card-desc">{cards[currentIndex].desc}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="decide-card-nav">
        {cards.map((card, i) => (
          <button
            key={card.id}
            onClick={() => activeIndex === undefined && setInternalIndex(i)}
            className={`decide-nav-item ${i === currentIndex ? 'is-active' : ''}`}
            aria-label={`View step ${card.id}`}
            style={{ cursor: activeIndex !== undefined ? 'default' : 'pointer' }}
          >
            <div className="decide-nav-bar">
              {i === currentIndex && (
                <motion.div 
                  className="decide-nav-progress"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: activeIndex !== undefined ? 0 : 4.5, ease: "linear" }}
                  style={{ transformOrigin: 'left' }}
                />
              )}
            </div>
            <span className="decide-nav-label">{card.id}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const appRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const blueprintRef = useRef<HTMLDivElement>(null);
  const bpTimersRef = useRef<number[]>([]);
  const scoreRafRef = useRef<number | null>(null);
  const [bpStarted, setBpStarted] = useState(false);
  const [processingActive, setProcessingActive] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [cardStates, setCardStates] = useState<Array<'hidden' | 'loading' | 'done'>>([
    'hidden',
    'hidden',
    'hidden',
    'hidden'
  ]);
  const [scoreValue, setScoreValue] = useState(0);
  const [scoreStarted, setScoreStarted] = useState(false);
  const [approvedVisible, setApprovedVisible] = useState(false);
  const [pipelineComplete, setPipelineComplete] = useState(false);

  const decideRef = useRef<HTMLDivElement>(null);
  const [decideIndex, setDecideIndex] = useState(0);

  const reducedMotion = useReducedMotion();
  const reduce = reducedMotion === true;
  const { scrollY } = useScroll();
  const heroParallaxY = useTransform(scrollY, [0, 900], [0, 140]);

  const sectionVariants = useMemo(
    () =>
      reduce
        ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
        : {
            hidden: { opacity: 0, y: 60, scale: 0.97, filter: 'blur(10px)' },
            visible: {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              transition: { duration: 1.2, ease: EASE },
            },
          },
    [reduce]
  );

  const staggerContainer = useMemo(
    () =>
      reduce
        ? { hidden: {}, visible: {} }
        : {
            hidden: {},
            visible: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
          },
    [reduce]
  );

  const staggerItem = useMemo(
    () =>
      reduce
        ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
        : {
            hidden: { opacity: 0, y: 40, filter: 'blur(8px)' },
            visible: {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: { duration: 1.0, ease: EASE },
            },
          },
    [reduce]
  );

  const heroWord = useMemo(
    () =>
      reduce
        ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
        : {
            hidden: { opacity: 0, y: 30, filter: 'blur(12px)', scale: 0.9 },
            visible: {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              scale: 1,
              transition: { duration: 0.9, ease: EASE },
            },
          },
    [reduce]
  );

  const heroTitleStagger = useMemo(
    () =>
      reduce
        ? { hidden: {}, visible: {} }
        : {
            hidden: {},
            visible: { transition: { staggerChildren: 0.048, delayChildren: 0.06 } },
          },
    [reduce]
  );

  const heroSubVariants = useMemo(
    () =>
      reduce
        ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
        : {
            hidden: { opacity: 0, y: 28 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.72, ease: EASE, delay: 0.48 },
            },
          },
    [reduce]
  );

  const heroLine1 = ['AI,', 'Designed', 'for', 'Decisions.'];
  const heroLine2 = ['Built', 'to', 'Deliver.'];

  const bpSteps = ['Intake', 'Generating', 'Blueprint', 'Governance', 'Export'];
  const bpRows = [
    {
      num: '01 · EXECUTIVE SUMMARY',
      title: 'Claims Auto-Adjudication Agent',
      val: '99.5% accuracy target · Payor vertical'
    },
    {
      num: '03 · DOMAIN CONTEXT',
      title: 'Healthcare · HIPAA · HITRUST',
      val: 'PHI masking required · client-specific constraints'
    },
    {
      num: '06 · AGENT ARCHITECTURE',
      title: 'Agentic · Planner → Builder → Verifier',
      val: 'Orchestration pattern · multi-agent'
    },
    {
      num: '09 · TEST CONTRACT',
      title: '142 test cases · 85% coverage target',
      val: 'Functional + security validation included'
    }
  ];
  const bpBars = [
    { height: 22, hi: true },
    { height: 18, hi: true },
    { height: 20, hi: true },
    { height: 14, hi: false },
    { height: 19, hi: true },
    { height: 12, hi: false },
    { height: 16, hi: true },
    { height: 21, hi: true }
  ];

  useLayoutEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;

    const syncNavScrollOffset = () => {
      const h = Math.ceil(navEl.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--nav-scroll-offset', `${h}px`);
    };

    syncNavScrollOffset();
    document.fonts?.ready?.then(syncNavScrollOffset).catch(() => {});
    const ro = new ResizeObserver(syncNavScrollOffset);
    ro.observe(navEl);
    window.addEventListener('resize', syncNavScrollOffset);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncNavScrollOffset);
    };
  }, []);

  /** In-page anchors: scroll so section top clears the fixed nav (measured at scroll time). */
  const scrollToSectionId = useCallback((id: string, behavior: ScrollBehavior) => {
    const el = document.getElementById(id);
    if (!el) return;
    const navEl = navRef.current;
    const offset = navEl
      ? Math.ceil(navEl.getBoundingClientRect().height)
      : Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-scroll-offset')
        ) || 0;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior });
  }, []);

  useLayoutEffect(() => {
    const raw = window.location.hash.slice(1);
    if (!raw) return;
    const id = decodeURIComponent(raw);
    if (!document.getElementById(id)) return;
    scrollToSectionId(id, 'auto');
  }, [scrollToSectionId]);

  useEffect(() => {
    const root = appRef.current;
    if (!root) return;

    const prefersSmooth = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      const a = target.closest('a');
      if (!(a instanceof HTMLAnchorElement) || !a.hash) return;

      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      const hash = url.hash;
      if (!hash || hash === '#') return;
      const id = decodeURIComponent(hash.slice(1));
      if (!id || !document.getElementById(id)) return;

      e.preventDefault();
      const smooth: ScrollBehavior = prefersSmooth() ? 'smooth' : 'auto';
      scrollToSectionId(id, smooth);
      if (window.location.hash !== hash) {
        history.pushState(null, '', hash);
      }
    };

    const onPopState = () => {
      const raw = window.location.hash.slice(1);
      if (!raw) {
        window.scrollTo({ top: 0, behavior: prefersSmooth() ? 'smooth' : 'auto' });
        return;
      }
      const id = decodeURIComponent(raw);
      if (!document.getElementById(id)) return;
      scrollToSectionId(id, prefersSmooth() ? 'smooth' : 'auto');
    };

    root.addEventListener('click', onClick);
    window.addEventListener('popstate', onPopState);
    
    return () => {
      root.removeEventListener('click', onClick);
      window.removeEventListener('popstate', onPopState);
    };
  }, [scrollToSectionId]);

  useEffect(() => {
    // Add scroll event logic
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const wh = window.innerHeight;
      const maxScroll = document.body.scrollHeight - wh;
      const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
      document.body.style.setProperty('--scroll-progress', progress.toString());
      
      const nav = document.querySelector('.nav');
      if (nav) {
        if (scrollY > 50) {
          nav.setAttribute('data-scrolled', 'true');
        } else {
          nav.removeAttribute('data-scrolled');
        }
      }
      
      // Decide Section Scroll Logic
      if (decideRef.current) {
        const rect = decideRef.current.getBoundingClientRect();
        const wh = window.innerHeight;
        // Check if top of decide section is at or above viewport top,
        // and bottom is below viewport top
        if (rect.top <= 0 && rect.bottom >= wh) {
          const scrolled = -rect.top;
          const scrollableDistance = rect.height - wh;
          if (scrollableDistance > 0) {
            let progress = scrolled / scrollableDistance;
            progress = Math.max(0, Math.min(1, progress));
            const newIndex = Math.min(2, Math.max(0, Math.floor(progress * 3)));
            setDecideIndex(newIndex);
          }
        } else if (rect.top > 0) {
          setDecideIndex(0);
        } else if (rect.bottom < wh) {
          setDecideIndex(2);
        }
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const target = blueprintRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setBpStarted(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!bpStarted) return;

    const STEP_INTERVAL = 700;
    const STEP_COMPLETE_OFFSET = 490;
    const CARD_START_DELAY = 240;
    const CARD_STAGGER = 330;
    const CARD_LOADING_MS = 380;

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      bpTimersRef.current.push(id);
    };

    setProcessingActive(true);
    setPipelineComplete(false);
    setActiveStep(0);
    setCompletedSteps(0);
    setCardStates(['hidden', 'hidden', 'hidden', 'hidden']);
    setScoreStarted(false);
    setScoreValue(0);
    setApprovedVisible(false);

    bpSteps.forEach((_, i) => {
      schedule(() => setActiveStep(i), i * STEP_INTERVAL);
      schedule(() => setCompletedSteps(i + 1), i * STEP_INTERVAL + STEP_COMPLETE_OFFSET);
    });

    const stepperTotalMs = (bpSteps.length - 1) * STEP_INTERVAL + STEP_COMPLETE_OFFSET;
    bpRows.forEach((_, i) => {
      const loadingAt = stepperTotalMs + CARD_START_DELAY + i * CARD_STAGGER;
      const resolveAt = loadingAt + CARD_LOADING_MS;
      schedule(() => {
        setCardStates((prev) => {
          const next = [...prev];
          next[i] = 'loading';
          return next;
        });
      }, loadingAt);
      schedule(() => {
        setCardStates((prev) => {
          const next = [...prev];
          next[i] = 'done';
          return next;
        });
      }, resolveAt);
    });

    const cardsDoneAt =
      stepperTotalMs + CARD_START_DELAY + (bpRows.length - 1) * CARD_STAGGER + CARD_LOADING_MS;
    schedule(() => {
      setProcessingActive(false);
      setPipelineComplete(true);
      setScoreStarted(true);

      const scoreTarget = 82;
      const duration = 1100;
      const start = performance.now();
      const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
      const animate = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = easeOut(t);
        const raw = Math.round(scoreTarget * eased);
        setScoreValue(Math.max(0, Math.min(scoreTarget, raw)));
        if (t < 1) {
          scoreRafRef.current = window.requestAnimationFrame(animate);
        } else {
          setScoreValue(scoreTarget);
          schedule(() => setApprovedVisible(true), 150);
        }
      };
      scoreRafRef.current = window.requestAnimationFrame(animate);
    }, cardsDoneAt + 260);

    return () => {
      bpTimersRef.current.forEach((id) => window.clearTimeout(id));
      bpTimersRef.current = [];
      if (scoreRafRef.current !== null) {
        window.cancelAnimationFrame(scoreRafRef.current);
        scoreRafRef.current = null;
      }
    };
  }, [bpStarted]);

  return (
    <MotionConfig reducedMotion="always">
    <div className="app-container" ref={appRef}>
      <GlobalAmbientSystem />
      

{/* ============================================================
     NAV
     ============================================================ */}
<header ref={navRef} className="nav" data-nav="">
  <a className="nav-brand" href="#top" aria-label="SENZAI">
    <img src={img2} alt="SENZAI" className="nav-mark" />
  </a>
  <nav className="nav-links" aria-label="Primary">
    <a href="#problem">Why Senzai</a>
    <a href="#decide">Decide</a>
    <a href="#design">Design</a>
    <a href="#accelerate">Accelerate</a>
    <a href="#govern">Govern</a>
    <a href="#reuse">Reuse</a>
  </nav>
  <motion.a
    className="nav-cta"
    href="#cta"
    whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
    whileTap={reduce ? undefined : { scale: 0.98 }}
    transition={{ duration: 0.26, ease: EASE }}
  >
    Request Demo<span aria-hidden="true">→</span>
  </motion.a>
</header>


{/* ============================================================
     SECTIONS — scroll the page, the world reacts.
     Each section is a "stage" the camera moves to.
     ============================================================ */}
<main id="top">

  {/* HERO */}
  <motion.section
    className="stage stage-hero"
    data-stage-id="hero"
    id="hero"
    initial="hidden"
    animate="visible"
    variants={sectionVariants}
  >
    <div className="stage-inner hero-inner">
      <motion.div className="hero-parallax-bg" style={{ y: reduce ? 0 : heroParallaxY }} aria-hidden>
        <div className="hero-parallax-blob hero-parallax-blob--a" />
        <div className="hero-parallax-blob hero-parallax-blob--b" />
      </motion.div>
      <div className="hero-title-aurora" aria-hidden />
      <motion.div variants={staggerContainer} initial="hidden" animate="visible">
        <motion.div className="hero-eyebrow" variants={staggerItem}>
          <span className="dot"></span>
          Infinite's Enterprise AI Delivery Operating System
        </motion.div>
        <motion.h1 className="hero-title" variants={heroTitleStagger}>
          <span className="hero-title-line">
            {heroLine1.map((w) => (
              <motion.span key={w} variants={heroWord} className="hero-word" style={{ marginRight: '0.28em' }}>
                {w}
              </motion.span>
            ))}
          </span>
          <span className="hero-title-line">
            {heroLine2.map((w) => (
              <motion.span key={w} variants={heroWord} className="hero-word grad" style={{ marginRight: '0.28em' }}>
                {w}
              </motion.span>
            ))}
          </span>
        </motion.h1>
        <motion.p className="hero-sub" variants={heroSubVariants}>
          From raw idea to governed AI outcome — one continuous loop.
          Scored. Blueprinted. Built. Governed. Every output a reusable asset.
        </motion.p>
        <motion.div className="hero-ctas" variants={staggerItem}>
          <motion.a
            className="btn btn-primary"
            href="#cta"
            whileHover={reduce ? undefined : { y: -3, scale: 1.02 }}
            whileTap={reduce ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            Request a Demo<span aria-hidden="true">→</span>
          </motion.a>
          <motion.a
            className="btn btn-ghost"
            href="#problem"
            whileHover={reduce ? undefined : { y: -2 }}
            whileTap={reduce ? undefined : { scale: 0.99 }}
            transition={{ duration: 0.26, ease: EASE }}
          >
            Explore the Platform
          </motion.a>
        </motion.div>
        <motion.div className="hero-tags" variants={staggerItem}>
          <span>Governance by Design</span>
          <span>Decision-to-Build in Minutes</span>
          <span>Enterprise AI System of Record</span>
        </motion.div>
        <motion.div className="hero-scroll-cue" variants={staggerItem}>
          <span>Scroll</span>
          <i></i>
        </motion.div>
      </motion.div>
    </div>
  </motion.section>


  {/* PROBLEM */}
  <motion.section
    className="stage stage-problem"
    data-stage-id="problem"
    id="problem"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
  >
    <motion.div className="stage-inner" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
      <motion.div className="section-head" variants={staggerItem}>
        <div className="eyebrow">Why Senzai</div>
        <h2>Enterprise AI deserves<br />an operating system of its own.</h2>
      </motion.div>
      <motion.div className="problem-grid" variants={staggerItem}>
        <article className="problem-card" style={{"--i":"0"} as any} tabIndex={0} aria-label="No single source of truth">
          <div className="flip-card-inner">
            <div className="flip-card-face flip-card-front">
              <div className="problem-num">01</div>
              <div className="problem-media">
                <img src={whyTruth} alt="" loading="lazy" />
              </div>
              <h3>No single source of truth</h3>
            </div>
            <div className="flip-card-face flip-card-back">
              <div className="problem-num">01</div>
              <h3>No single source of truth</h3>
              <p>
                Without a governed Blueprint, every team interprets intent differently. Context drifts across runs, tools, and people — outputs diverge from what the business actually needed.
              </p>
            </div>
          </div>
        </article>
        <article className="problem-card" style={{"--i":"1"} as any} tabIndex={0} aria-label="Generic context, generic output">
          <div className="flip-card-inner">
            <div className="flip-card-face flip-card-front">
              <div className="problem-num">02</div>
              <div className="problem-media">
                <img src={whyContext} alt="" loading="lazy" />
              </div>
              <h3>Generic context, generic output</h3>
            </div>
            <div className="flip-card-face flip-card-back">
              <div className="problem-num">02</div>
              <h3>Generic context, generic output</h3>
              <p>
                AI without domain knowledge — industry patterns, client constraints, compliance rules — produces generic results. Precision requires context baked in from the start, not patched on later.
              </p>
            </div>
          </div>
        </article>
        <article className="problem-card" style={{"--i":"2"} as any} tabIndex={0} aria-label="Speed without governance">
          <div className="flip-card-inner">
            <div className="flip-card-face flip-card-front">
              <div className="problem-num">03</div>
              <div className="problem-media">
                <img src={whyGovernance} alt="" loading="lazy" />
              </div>
              <h3>Speed without governance</h3>
            </div>
            <div className="flip-card-face flip-card-back">
              <div className="problem-num">03</div>
              <h3>Speed without governance</h3>
              <p>
                Ungoverned AI velocity creates security gaps, audit failures, and technical debt that compounds faster than the code itself. Faster is only better when it's also governed.
              </p>
            </div>
          </div>
        </article>
      </motion.div>
    </motion.div>
  </motion.section>


  {/* LOOP REVEAL (Animated Living AI Loop) */}
  <Suspense fallback={<div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Loop...</div>}>
    <AiOperatingLoop />
  </Suspense>


  {/* DECIDE */}
  <motion.section
    className="stage stage-decide"
    data-stage-id="decide"
    id="decide"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
    ref={decideRef}
    style={{ height: '400vh', position: 'relative' }}
  >
    <div style={{ position: 'sticky', top: 'var(--nav-scroll-offset, 0px)', height: 'calc(100vh - var(--nav-scroll-offset, 0px))', display: 'flex', alignItems: 'center' }}>
      <div className="stage-inner split" style={{ width: '100%' }}>
      <motion.div className="split-copy" variants={staggerItem}>
        <div className="eyebrow">01 · Decide</div>
        <h2>Score every idea.<br />Build only the right ones.</h2>
        <p className="lede">
          Opportunity Radar surfaces and scores AI initiatives across value, feasibility, readiness, and compliance. Every idea is routed — Build, Validate, Explore, or Defer — before a single sprint is planned.
        </p>
        <DecideCardSwitcher 
          cards={[
            {
              id: '01',
              title: 'Multi-dimension scoring at intake.',
              desc: 'Value · Feasibility · Readiness · Compliance — a clear signal before any commitment.'
            },
            {
              id: '02',
              title: 'Visual opportunity landscape.',
              desc: 'Interactive radar heatmap. Spot patterns, verticals, and priorities your leadership can act on.'
            },
            {
              id: '03',
              title: 'Routed into Portfolio Pipeline.',
              desc: 'Promoted ideas flow directly into the governed pipeline — Idea → Validating → Blueprinted → In Factory → Live.'
            }
          ]} 
          activeIndex={decideIndex}
        />
      </motion.div>
      <motion.div className="split-art" variants={staggerItem}>
        <div className="screen tilt">
          <div className="screen-bar">
            <span className="dot dot-r"></span><span className="dot dot-y"></span><span className="dot dot-g"></span>
            <span className="screen-title">AI Opportunity Radar</span>
          </div>
          <Suspense fallback={<div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Radar...</div>}>
            <AiOpportunityRadar />
          </Suspense>
        </div>
      </motion.div>
      </div>
    </div>
  </motion.section>


  {/* DESIGN */}
  <motion.section
    className="stage stage-design"
    data-stage-id="design"
    id="design"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
  >
    <motion.div className="stage-inner split split-flip" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
      <motion.div className="split-copy" variants={staggerItem}>
        <div className="eyebrow">02 · Design</div>
        <h2>One Blueprint.<br />Every agent builds from it.</h2>
        <p className="lede">
          Blueprint Studio turns intent into a governed specification — 14 sections covering architecture, domain context, compliance, governance gates, and test contracts. Frozen at approval. Immutable in the Factory. The single source of truth for everything downstream.
        </p>
        <ul className="bullets">
          <li>
            <strong>Domain and client context, built in.</strong>
            Healthcare logic, financial rules, client-specific constraints — precision from the start, not retrofitted.
          </li>
          <li>
            <strong>Three governance gates.</strong>
            Blueprint only enters Factory after passing structured approval. No unapproved build ever runs.
          </li>
          <li>
            <strong>New Build and Modernize modes.</strong>
            Same governed Blueprint process — different starting points. Greenfield or existing system transformation.
          </li>
        </ul>
      </motion.div>
      <motion.div className="split-art" variants={staggerItem}>
        <div className="screen tilt tilt-flip">
          <div className="screen-bar">
            <span className="dot dot-r"></span><span className="dot dot-y"></span><span className="dot dot-g"></span>
            <span className="screen-title">Blueprint Studio</span>
          </div>
          <div
            className={`screen-body screen-body-light bp-sim ${processingActive ? 'is-processing' : ''} ${pipelineComplete ? 'is-complete' : ''}`}
            ref={blueprintRef}
          >
            <div className="bp-processing-overlay" aria-hidden="true"></div>
            <div className="bp-steps">
              {bpSteps.map((label, i) => {
                const stateClass = i < completedSteps ? 'done' : i === activeStep ? 'act' : 'wait';
                return (
                  <div className="bp-step" key={label}>
                    <div className={`bp-step-n ${stateClass}`}>{i < completedSteps ? '✓' : i + 1}</div>
                    <div className="bp-step-l">{label}</div>
                  </div>
                );
              })}
            </div>
            {bpRows.map((row, i) => (
              <div
                className={`bp-row ${cardStates[i] === 'done' ? 'done is-done' : ''} ${cardStates[i] === 'loading' ? 'is-loading' : ''}`}
                key={row.num}
              >
                <div className="bp-row-ping" aria-hidden="true"></div>
                <div className="bp-row-num">{row.num}</div>
                <div className="bp-row-title">{row.title}</div>
                <div className="bp-row-val">{row.val}</div>
              </div>
            ))}
            <div className={`bp-score ${scoreStarted ? 'is-live' : ''} ${approvedVisible ? 'is-approved' : ''}`}>
              <div>
                <div className="bps-l">SenzScore</div>
                <div className="bps-d">{approvedVisible ? '8 dimensions · Approved' : '8 dimensions · Validating...'}</div>
              </div>
              <div className="bps-right">
                <div className="bps-bars">
                  {bpBars.map((bar, i) => (
                    <span
                      key={`bar-${i}`}
                      style={{ height: `${bar.height}px`, transitionDelay: `${i * 90}ms` }}
                      className={bar.hi ? 'hi' : ''}
                    ></span>
                  ))}
                </div>
                <div className="bps-v">{scoreValue}</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  </motion.section>


  {/* ACCELERATE */}
  <motion.section
    className="stage stage-accelerate"
    data-stage-id="accelerate"
    id="accelerate"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
  >
    <motion.div className="stage-inner" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
      <motion.div className="section-head section-head-center" variants={staggerItem}>
        <div className="eyebrow">03 · Accelerate</div>
        <h2>Blueprint in.<br />Governed outcome out.</h2>
        <p className="lede">
          The Agent Factory takes the frozen Blueprint, runs parallel Senz agent threads, and produces a full runnable POC. Lock it and push to your IDE of choice — with epics, stories, and sprints ready.
        </p>
      </motion.div>

      <motion.div className="split" variants={staggerContainer}>
        <motion.div className="split-copy" variants={staggerItem}>
          <ul className="bullets">
            <li>
              <strong>Planner → Builder → Verifier.</strong>
              Human checkpoint after planning. Every build is spec-gated. No surprise outputs, no unapproved runs.
            </li>
            <li>
              <strong>Full POC, not scaffolding.</strong>
              The deliverable is a viewable, runnable product — not a code outline. Refine conversationally with agents before final push.
            </li>
            <li>
              <strong>IDE handoff with user stories.</strong>
              Push to Cursor, VS Code, or IntelliJ. Epics, stories, and sprint structure included — your team picks up exactly where SENZAI left off.
            </li>
          </ul>

          <div className="agents">
            <div className="agent-card">
              <div className="agent-name"><span className="agent-prefix">Dev</span>Senz</div>
              <div className="agent-role">Build Agent</div>
              <p>Generates production code from Blueprint spec. File-by-file visibility. Spec-driven. No guesswork.</p>
            </div>
            <div className="agent-card">
              <div className="agent-name"><span className="agent-prefix">Test</span>Senz</div>
              <div className="agent-role">Quality + Review Agent</div>
              <p>Writes and runs test suites against the Test Contract. Reviews code quality. Coverage enforced before push.</p>
            </div>
            <div className="agent-card">
              <div className="agent-name"><span className="agent-prefix">Data</span>Senz</div>
              <div className="agent-role">Data Engineering Agent</div>
              <p>Pipelines, schemas, migrations, integrations. PHI and PII handling built in from the Blueprint.</p>
            </div>
            <div className="agent-card">
              <div className="agent-name"><span className="agent-prefix">Secure</span>Senz</div>
              <div className="agent-role">Security Agent</div>
              <p>SAST, CVE scanning, compliance checks at every stage. Security is not a post-build step.</p>
            </div>
          </div>
        </motion.div>

        <motion.div className="split-art" variants={staggerItem}>
          <div className="screen tilt">
            <div className="screen-bar">
              <span className="dot dot-r"></span><span className="dot dot-y"></span><span className="dot dot-g"></span>
              <span className="screen-title">Agent Factory · Sprint 2 / 3</span>
            </div>
            <div className="screen-body screen-body-light">
              <div className="fac-phases">
                <div className="fp done">✓ Planner</div>
                <div className="fp active">Builder</div>
                <div className="fp">Verifier</div>
              </div>
              <div className="fac-row"><span className="fr-dot done"></span><span className="fr-name"><b>Dev</b>Senz</span><span className="fr-file">claims_handler.py · done</span></div>
              <div className="fac-row"><span className="fr-dot run"></span><span className="fr-name"><b>Test</b>Senz</span><span className="fr-file">test_eligibility.py · running…</span></div>
              <div className="fac-row"><span className="fr-dot run"></span><span className="fr-name"><b>Secure</b>Senz</span><span className="fr-file">CVE scan · 2 flagged, remediating</span></div>
              <div className="fac-row"><span className="fr-dot wait"></span><span className="fr-name"><b>Data</b>Senz</span><span className="fr-file">queued · data layer Sprint 3</span></div>
              <div className="fac-section">Sprint Plan · Jira Synced</div>
              <div className="fac-block">
                Epic 1 · Core claims engine (8 stories) ✓<br />
                Epic 2 · Integration layer (6 stories) · in progress<br />
                Epic 3 · Compliance hardening (4 stories) · queued
              </div>
              <div className="fac-out">✓ POC preview ready · Push to IDE → Cursor / VS Code / IntelliJ</div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  </motion.section>


  {/* GOVERN */}
  <motion.section
    className="stage stage-govern"
    data-stage-id="govern"
    id="govern"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
  >
    <motion.div className="stage-inner split split-flip" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
      <motion.div className="split-copy" variants={staggerItem}>
        <div className="eyebrow">04 · Govern</div>
        <h2>Nothing ships<br />without a trail.</h2>
        <p className="lede">
          Portfolio is the system of record for every idea, Blueprint, build, and agent. Stage gates enforce accountability at every transition. Audit trails are immutable. Govern is not a dashboard — it is the operating system itself.
        </p>
        <ul className="bullets">
          <li>
            <strong>Stage gates at every transition.</strong>
            Radar → Blueprint → Factory → Marketplace. Nothing advances without structured approval.
          </li>
          <li>
            <strong>Full lineage, always.</strong>
            Who ideated it. Who approved the Blueprint. Which agents built it. What changed. One place.
          </li>
          <li>
            <strong>ROI visible to leadership.</strong>
            Initiatives in flight, agents shipped, hours saved — live, without a separate reporting layer.
          </li>
        </ul>
      </motion.div>
      <motion.div className="split-art" variants={staggerItem}>
        <div className="screen tilt tilt-flip">
          <div className="screen-bar">
            <span className="dot dot-r"></span><span className="dot dot-y"></span><span className="dot dot-g"></span>
            <span className="screen-title">Portfolio · Govern</span>
          </div>
          <div className="screen-body screen-body-light">
            <div className="pf-head">
              <div>
                <div className="pf-eye">AI Pipeline</div>
                <div className="pf-title">Portfolio</div>
                <div className="pf-sub">Manage AI initiatives across the lifecycle</div>
              </div>
              <button type="button" className="pf-cta">+ New Use Case</button>
            </div>
            <div className="pf-tools">
              <span className="pf-seg active">▦ Board</span>
              <span className="pf-seg">≡ List</span>
              <span className="pf-search">Search…</span>
              <span className="pf-filter">All Domains ▾</span>
            </div>
            <div className="pf-board">
              <div className="pf-col">
                <div className="pf-h pf-h-idea">Idea <span>13</span></div>
                <div className="pf-card"><div className="pf-t">Auth lookup tool for US payer</div><div className="pf-d">Finance</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">RAG</span></div></div>
                <div className="pf-card"><div className="pf-t">Enterprise Search Enhancement</div><div className="pf-d">Customer Experience</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">RAG</span></div></div>
              </div>
              <div className="pf-col">
                <div className="pf-h pf-h-val">Validating <span>6</span></div>
                <div className="pf-card pf-card-val"><div className="pf-t">AI in Financial Services — Autonomous Credit…</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">Agentic</span></div></div>
                <div className="pf-card pf-card-val"><div className="pf-t">Real-Time Fraud Detection and…</div><div className="pf-d">Procurement</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">Agentic</span></div></div>
              </div>
              <div className="pf-col">
                <div className="pf-h pf-h-bp">Blueprinted <span>203</span></div>
                <div className="pf-card pf-card-bp"><div className="pf-t">AI-Powered Employee Helpdesk</div><div className="pf-d">Customer Experience</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">Hybrid</span></div></div>
                <div className="pf-card pf-card-bp"><div className="pf-t">AI-Powered Employee Helpdesk</div><div className="pf-d">Research &amp; Development</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">Agentic</span></div></div>
              </div>
              <div className="pf-col">
                <div className="pf-h pf-h-fac">In Factory <span>35</span></div>
                <div className="pf-card pf-card-fac"><div className="pf-t">Employee leave management</div><div className="pf-d">HR &amp; People</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">Automation</span></div></div>
                <div className="pf-card pf-card-fac"><div className="pf-t">Meeting notes summarizer</div><div className="pf-d">IT &amp; Security</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">Automation</span></div></div>
              </div>
              <div className="pf-col">
                <div className="pf-h pf-h-live">Live <span>8</span></div>
                <div className="pf-card pf-card-live"><div className="pf-t">AI-based Resume Screening System</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">RAG</span></div></div>
                <div className="pf-card pf-card-live"><div className="pf-t">D365 journal Process engine</div><div className="pf-d">Data &amp; Analytics</div><div className="pf-tags"><span className="pf-tag tag-bl">Build</span><span className="pf-tag tag-bl">Agentic</span></div></div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  </motion.section>


  {/* REUSE / MARKETPLACE */}
  <motion.section
    className="stage stage-reuse"
    data-stage-id="reuse"
    id="reuse"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
  >
    <motion.div className="stage-inner split" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
      <motion.div className="split-copy" variants={staggerItem}>
        <div className="eyebrow">05 · Reuse</div>
        <h2>Every output becomes<br />a reusable asset.</h2>
        <p className="lede">
          Every POC the Factory produces, every agent that runs — lands in the Marketplace. The next team starts from a proven foundation. The more SENZAI delivers, the faster every future delivery becomes.
        </p>
        <ul className="bullets">
          <li>
            <strong>Reuse scan before every Blueprint.</strong>
            SENZAI checks Marketplace before generating anything new. Reuse first. Build second. Always.
          </li>
          <li>
            <strong>Agents, POCs, tools, and patterns.</strong>
            Senz agents available standalone. Completed POCs as accelerators. Governed connectors your teams can trust out of the box.
          </li>
          <li>
            <strong>Continuously enriched by every delivery.</strong>
            Each Factory run adds to Marketplace. The enterprise AI flywheel compounds with every initiative.
          </li>
        </ul>
      </motion.div>
      <motion.div className="split-art" variants={staggerItem}>
        <div className="screen tilt">
          <div className="screen-bar">
            <span className="dot dot-r"></span><span className="dot dot-y"></span><span className="dot dot-g"></span>
            <span className="screen-title">Marketplace</span>
          </div>
          <div className="screen-body screen-body-light">
            <div className="mk-banner">↩ 2 Marketplace matches found for current Blueprint</div>
            <div className="mk-grid">
              <div className="mk-card"><div className="mk-cat">POC</div><div className="mk-name">Claims Adjudication Agent</div><span className="mk-tag tag-em">Production</span></div>
              <div className="mk-card"><div className="mk-cat">Agent</div><div className="mk-name">DevSenz</div><span className="mk-tag tag-in">Standalone</span></div>
              <div className="mk-card"><div className="mk-cat">Tool</div><div className="mk-name">AI Readiness Assessment</div><span className="mk-tag tag-em">Production</span></div>
              <div className="mk-card"><div className="mk-cat">Pattern</div><div className="mk-name">HIPAA Connector Template</div><span className="mk-tag tag-em">Governed</span></div>
              <div className="mk-card"><div className="mk-cat">Tool</div><div className="mk-name">ROI Calculator</div><span className="mk-tag tag-em">Production</span></div>
              <div className="mk-card"><div className="mk-cat">Agent</div><div className="mk-name">SecureSenz</div><span className="mk-tag tag-in">Standalone</span></div>
            </div>
            <div className="mk-foot" data-placeholder="">38 assets · enriched by every Factory delivery</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  </motion.section>


  {/* TESTIMONIALS — placeholder, marked */}
  <motion.section
    className="stage stage-testimonials"
    data-stage-id="testimonials"
    id="testimonials"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
  >
    <motion.div className="stage-inner" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
      <motion.div className="section-head section-head-center" variants={staggerItem}>
        <div className="eyebrow">From our clients</div>
        <h2>The first AI delivery system<br />built for governance from day one.</h2>
      </motion.div>
      <motion.div variants={staggerItem} style={{ width: '100%' }}>
        <Suspense fallback={<div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Testimonials...</div>}>
          <TestimonialsSlider />
        </Suspense>
      </motion.div>
    </motion.div>
  </motion.section>


  {/* CTA */}
  <motion.section
    className="stage stage-cta"
    data-stage-id="cta"
    id="cta"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
  >
    <motion.div
      className="stage-inner cta-inner"
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
    >
      <motion.div className="eyebrow" variants={staggerItem}>SENZAI</motion.div>
      <motion.h2 variants={staggerItem}>From idea to governed outcome.<br /><span className="grad">In days, not quarters.</span></motion.h2>
      <motion.p className="lede" variants={staggerItem}>
        See SENZAI in action — the loop that turns enterprise AI demand into production-ready, reusable, governed outcomes.
      </motion.p>
      <motion.div className="hero-ctas" variants={staggerItem}>
        <motion.a
          className="btn btn-primary"
          href="mailto:senzai@infinite.com?subject=SENZAI%20Demo%20Request"
          whileHover={reduce ? undefined : { y: -3, scale: 1.02 }}
          whileTap={reduce ? undefined : { scale: 0.98 }}
          transition={{ duration: 0.28, ease: EASE }}
        >
          Request a Demo<span aria-hidden="true">→</span>
        </motion.a>
        <motion.a
          className="btn btn-ghost"
          href="#hero"
          whileHover={reduce ? undefined : { y: -2 }}
          whileTap={reduce ? undefined : { scale: 0.99 }}
          transition={{ duration: 0.26, ease: EASE }}
        >
          Back to Top
        </motion.a>
      </motion.div>
      <motion.div className="cta-tag" variants={staggerItem}>Decide · Design · Accelerate · Govern</motion.div>
    </motion.div>
  </motion.section>


  {/* FOOTER */}
  <motion.footer
    className="site-foot"
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={sectionVariants}
  >
    <div className="foot-inner">
      <div className="foot-brand">
        <img src={img3} alt="" className="foot-mark" />
        <div>
          <div className="foot-name">SENZAI</div>
          <div className="foot-parent">
            by
            <img src={img4} alt="Infinite Computer Solutions" className="foot-infinite" />
          </div>
        </div>
      </div>
      <ul className="foot-links">
        <li><a href="#decide">Platform</a></li>
        <li><a href="#accelerate">Agent Factory</a></li>
        <li><a href="#reuse">Marketplace</a></li>
        <li><a href="mailto:senzai@infinite.com">Contact</a></li>
      </ul>
      <div className="foot-copy">© 2026 Infinite Computer Solutions</div>
    </div>
  </motion.footer>

</main>





    </div>
    </MotionConfig>
  );
}
