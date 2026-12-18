interface LoadingScreenProps {
  progress: number;
  fadingOut: boolean;
  prefersReducedMotion: boolean;
}

function getStatusMessage(progress: number): string {
  if (progress < 30) return 'Folding the paper plane...';
  if (progress < 65) return 'Gathering the islands...';
  if (progress < 95) return 'Warming up the sky...';
  return 'Ready.';
}

export function LoadingScreen({
  progress,
  fadingOut,
  prefersReducedMotion,
}: LoadingScreenProps) {
  const clamped = Math.max(0, Math.min(100, progress));
  const rounded = Math.round(clamped);
  const statusText = getStatusMessage(rounded);

  const size = 150;
  const center = size / 2;
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  // Leading-edge coordinates and clockwise tangent angle for the tiny paper plane
  const fraction = clamped / 100;
  const angleRad = -Math.PI / 2 + fraction * 2 * Math.PI;
  const planeX = center + radius * Math.cos(angleRad);
  const planeY = center + radius * Math.sin(angleRad);
  const planeDeg = fraction * 360;

  return (
    <div
      className={`loader-overlay ${fadingOut ? 'is-fading' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Loading portfolio"
    >
      <div className="loader-card">
        <div
          className="loader-ring-wrap"
          role="progressbar"
          aria-label="Portfolio loading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={rounded}
        >
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="loader-svg"
            aria-hidden="true"
          >
            {/* Salvia Blue track at low opacity */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="var(--salvia-blue)"
              strokeOpacity="0.22"
              strokeWidth="3.5"
            />
            {/* Grenadine Pink progress arc with rounded ends */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="var(--grenadine-pink)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${center} ${center})`}
            />
            {/* Tiny Pale Lemon Yellow paper plane sitting at the arc's leading edge */}
            {!prefersReducedMotion && (
              <g transform={`translate(${planeX.toFixed(2)}, ${planeY.toFixed(2)}) rotate(${planeDeg.toFixed(1)})`}>
                <path
                  d="M 7 0 L -5 -4.2 L -2.6 0 L -5 4.2 Z"
                  fill="var(--pale-lemon)"
                />
                <path
                  d="M 7 0 L -2.6 0 L -4.2 1.8 Z"
                  fill="var(--salvia-blue)"
                  opacity="0.7"
                />
              </g>
            )}
          </svg>

          <span className="loader-percent">{rounded}%</span>
        </div>

        <p className="loader-status" role="status" aria-live="polite">
          {statusText}
        </p>
      </div>
    </div>
  );
}
