import { useCallback, useEffect, useRef, useState } from 'react';
import { SECTIONS, type SectionId } from '../data/resume';
import { loadDuskArchipelago } from '../utils/archipelagoLoader';
import { isWebGLAvailable } from '../utils/webgl';

function detectChromiumRefractionSupport(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isFirefox = /Firefox\//i.test(ua);
  const isSafariOnly = /Safari\//i.test(ua) && !/Chrome|Chromium|Edg|OPR/i.test(ua);
  const isChromium = /Chrome|Chromium|Edg|OPR/i.test(ua) && !isFirefox && !isSafariOnly;
  const isSmallScreen = window.matchMedia('(max-width: 768px)').matches;
  return isChromium && !isSmallScreen;
}

export function usePortfolioMode() {
  const [webglSupported, setWebglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [prefersReducedTransparency, setPrefersReducedTransparency] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
  });
  const [supportsEdgeRefraction, setSupportsEdgeRefraction] = useState<boolean>(() =>
    detectChromiumRefractionSupport(),
  );
  const [manualPlain, setManualPlain] = useState<boolean | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('intro');
  const [sceneReady, setSceneReady] = useState<boolean>(false);

  // Skip the loader immediately if WebGL is unavailable
  const [loaderMounted, setLoaderMounted] = useState<boolean>(() => isWebGLAvailable());
  const [loaderFading, setLoaderFading] = useState<boolean>(false);
  const [loaderProgress, setLoaderProgress] = useState<number>(12);

  const scrollProgressRef = useRef<number>(0);
  const targetProgressRef = useRef<number>(12);
  const canvasReadyResolverRef = useRef<(() => void) | null>(null);
  const loaderFinishedRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const transMq = window.matchMedia('(prefers-reduced-transparency: reduce)');
    const mobileMq = window.matchMedia('(max-width: 768px)');

    const onMotionChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    const onTransChange = (event: MediaQueryListEvent) => {
      setPrefersReducedTransparency(event.matches);
    };
    const onViewportChange = () => {
      setSupportsEdgeRefraction(detectChromiumRefractionSupport());
    };

    motionMq.addEventListener('change', onMotionChange);
    transMq.addEventListener('change', onTransChange);
    mobileMq.addEventListener('change', onViewportChange);
    return () => {
      motionMq.removeEventListener('change', onMotionChange);
      transMq.removeEventListener('change', onTransChange);
      mobileMq.removeEventListener('change', onViewportChange);
    };
  }, []);

  const isPlainMode =
    manualPlain !== null ? manualPlain : !webglSupported || prefersReducedMotion;

  const isSolidPanels = prefersReducedTransparency || prefersReducedMotion;

  const markSceneCanvasReady = useCallback(() => {
    canvasReadyResolverRef.current?.();
    canvasReadyResolverRef.current = null;
  }, []);

  const handleSceneError = useCallback(() => {
    setManualPlain(true);
    targetProgressRef.current = 100;
    setLoaderProgress(100);
    if (!loaderFinishedRef.current) {
      loaderFinishedRef.current = true;
      setLoaderFading(true);
      globalThis.setTimeout(() => setLoaderMounted(false), 500);
    }
  }, []);

  // Track real loading progress (headshot, fonts, 3D scene chunk, WebGL canvas first frame)
  useEffect(() => {
    const webglOk = isWebGLAvailable();
    if (!webglOk) {
      setWebglSupported(false);
      setLoaderMounted(false);
      return;
    }

    let cancelled = false;
    const startTime = performance.now();
    const minDisplayMs = 600;
    let rafId = 0;
    let fadeTimer = 0;
    let unmountTimer = 0;
    let timeoutTimer = 0;
    let currentDisplay = 12;

    const advanceTarget = (nextValue: number) => {
      if (cancelled) return;
      targetProgressRef.current = Math.max(targetProgressRef.current, Math.min(100, nextValue));
      if (prefersReducedMotion) {
        const elapsed = performance.now() - startTime;
        const capped = elapsed < minDisplayMs ? Math.min(targetProgressRef.current, 95) : targetProgressRef.current;
        currentDisplay = Math.max(currentDisplay, capped);
        setLoaderProgress(currentDisplay);
      }
    };

    const startFadeOut = () => {
      if (cancelled || loaderFinishedRef.current) return;
      loaderFinishedRef.current = true;
      setLoaderProgress(100);
      fadeTimer = globalThis.setTimeout(() => {
        if (cancelled) return;
        setLoaderFading(true);
        unmountTimer = globalThis.setTimeout(() => {
          if (!cancelled) setLoaderMounted(false);
        }, 500);
      }, 90);
    };

    // 15s fallback -> switch to Plain View and fade loader out
    timeoutTimer = globalThis.setTimeout(() => {
      if (cancelled || loaderFinishedRef.current) return;
      setManualPlain(true);
      targetProgressRef.current = 100;
      startFadeOut();
    }, 15000);

    // 1. Track headshot image
    const imgPromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.src = '/shivam-headshot.jpg';
      if (img.complete) {
        resolve();
        return;
      }
      img.addEventListener('load', () => resolve(), { once: true });
      img.addEventListener('error', () => resolve(), { once: true });
    }).then(() => {
      advanceTarget(prefersReducedMotion ? 55 : 35);
    });

    // 2. Track web fonts
    const fontsPromise = (
      document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve()
    )
      .catch(() => undefined)
      .then(() => {
        advanceTarget(prefersReducedMotion ? 100 : 55);
      });

    // 3. Track 3D scene chunk & WebGL first frame (skipped in prefers-reduced-motion Plain View)
    const scenePromise = prefersReducedMotion
      ? Promise.resolve()
      : loadDuskArchipelago()
          .then(() => {
            if (cancelled) return;
            advanceTarget(80);
            return new Promise<void>((resolve) => {
              canvasReadyResolverRef.current = resolve;
              setSceneReady(true);
            });
          })
          .then(() => {
            advanceTarget(100);
          })
          .catch(() => {
            if (!cancelled) {
              setManualPlain(true);
              advanceTarget(100);
            }
          });

    const allReady = Promise.all([imgPromise, fontsPromise, scenePromise]).then(() => {
      advanceTarget(100);
    });

    if (prefersReducedMotion) {
      allReady.then(() => {
        const remaining = Math.max(0, minDisplayMs - (performance.now() - startTime));
        fadeTimer = globalThis.setTimeout(() => {
          startFadeOut();
        }, remaining);
      });
    } else {
      let lastTick = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        const dt = Math.min(50, now - lastTick);
        lastTick = now;
        const elapsed = now - startTime;
        const realTarget = targetProgressRef.current;

        // During the first 600ms, cap ceiling smoothly so a fast load doesn't flash
        const timeCeiling = Math.min(100, 12 + (elapsed / minDisplayMs) * 88);
        const goal = elapsed < minDisplayMs ? Math.min(realTarget, timeCeiling) : realTarget;

        if (currentDisplay < goal) {
          const step = Math.max(0.45, (goal - currentDisplay) * Math.min(1, dt * 0.014));
          currentDisplay = Math.min(goal, currentDisplay + step);
          if (goal >= 100 && 100 - currentDisplay < 0.6) {
            currentDisplay = 100;
          }
          setLoaderProgress(currentDisplay);
        }

        if (realTarget >= 100 && elapsed >= minDisplayMs && currentDisplay >= 100) {
          startFadeOut();
          return;
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      globalThis.clearTimeout(fadeTimer);
      globalThis.clearTimeout(unmountTimer);
      globalThis.clearTimeout(timeoutTimer);
    };
  }, [prefersReducedMotion]);

  // Track scroll progress across sections and active section id
  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const sectionEls = SECTIONS.map((s) => document.getElementById(s.id)).filter(
        (el): el is HTMLElement => Boolean(el),
      );
      if (sectionEls.length === 0) return;

      const viewportMid = window.scrollY + window.innerHeight * 0.42;
      const firstTop = sectionEls[0].offsetTop;
      const lastTop = sectionEls[sectionEls.length - 1].offsetTop;
      const span = Math.max(1, lastTop - firstTop);
      const rawProgress = (viewportMid - firstTop) / span;
      scrollProgressRef.current = Math.min(1, Math.max(0, rawProgress));

      let closestId: SectionId = sectionEls[0].id as SectionId;
      let closestDist = Infinity;
      for (const el of sectionEls) {
        const center = el.offsetTop + el.offsetHeight * 0.35;
        const dist = Math.abs(viewportMid - center);
        if (dist < closestDist) {
          closestDist = dist;
          closestId = el.id as SectionId;
        }
      }
      setActiveSection((prev) => (prev === closestId ? prev : closestId));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    if (window.scrollY > 0) {
      onScroll();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const togglePlainMode = () => {
    setManualPlain((prev) => {
      const current = prev !== null ? prev : !webglSupported || prefersReducedMotion;
      const nextPlain = !current;
      if (!nextPlain && webglSupported) {
        setSceneReady(true);
      }
      return nextPlain;
    });
  };

  return {
    webglSupported,
    prefersReducedMotion,
    prefersReducedTransparency,
    isSolidPanels,
    supportsEdgeRefraction,
    isPlainMode,
    sceneReady,
    activeSection,
    scrollProgressRef,
    loaderMounted,
    loaderFading,
    loaderProgress,
    markSceneCanvasReady,
    handleSceneError,
    togglePlainMode,
  };
}
