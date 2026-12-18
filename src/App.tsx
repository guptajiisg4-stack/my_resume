import { Suspense, lazy, useState } from 'react';
import { usePortfolioMode } from './hooks/usePortfolioMode';
import { loadDuskArchipelago } from './utils/archipelagoLoader';
import { Header } from './components/Header';
import { PortfolioSections } from './components/PortfolioSections';
import { ResumeModal } from './components/ResumeModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingScreen } from './components/LoadingScreen';

const DuskArchipelago = lazy(() =>
  loadDuskArchipelago().then((mod) => ({
    default: mod.DuskArchipelago,
  })),
);

export function App() {
  const {
    webglSupported,
    prefersReducedMotion,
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
  } = usePortfolioMode();

  const [resumeOpen, setResumeOpen] = useState(false);

  const enableEdgeRefraction =
    supportsEdgeRefraction && !isSolidPanels && !isPlainMode;

  const rootClassNames = [
    isPlainMode ? 'is-plain' : 'is-3d',
    isSolidPanels ? 'is-solid-panels' : 'is-liquid-glass',
    enableEdgeRefraction ? 'has-edge-refract' : '',
    sceneReady && !isPlainMode && !isSolidPanels ? 'has-3d-canvas' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClassNames}>
      {loaderMounted && (
        <LoadingScreen
          progress={loaderProgress}
          fadingOut={loaderFading}
          prefersReducedMotion={prefersReducedMotion}
        />
      )}

      {/* SVG edge refraction filter used only on Chromium desktop when glass is active */}
      {enableEdgeRefraction && (
        <svg className="liquid-svg-defs" aria-hidden="true">
          <defs>
            <filter
              id="liquid-glass-refract"
              x="-5%"
              y="-5%"
              width="110%"
              height="110%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.012 0.018"
                numOctaves="2"
                seed="4"
                result="noise"
              />
              <feGaussianBlur in="noise" stdDeviation="2.5" result="softNoise" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="softNoise"
                scale="10"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {isPlainMode ? (
        <div className="plain-backdrop" aria-hidden="true" />
      ) : (
        <div className="scene-stage" aria-hidden="true">
          <ErrorBoundary fallback={<div className="plain-backdrop" />} onError={handleSceneError}>
            {sceneReady ? (
              <Suspense fallback={<div className="plain-backdrop" />}>
                <DuskArchipelago
                  scrollProgressRef={scrollProgressRef}
                  onReady={markSceneCanvasReady}
                />
              </Suspense>
            ) : (
              <div className="plain-backdrop" />
            )}
          </ErrorBoundary>
        </div>
      )}

      <Header
        activeSection={activeSection}
        isPlainMode={isPlainMode}
        webglSupported={webglSupported}
        onToggleMode={togglePlainMode}
      />

      <div className="app-shell">
        <PortfolioSections
          isSolidPanels={isSolidPanels}
          isPlainMode={isPlainMode}
          onOpenResumeModal={() => setResumeOpen(true)}
        />
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}

export default App;
