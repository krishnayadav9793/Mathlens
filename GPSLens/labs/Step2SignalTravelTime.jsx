import React, { useState, useMemo } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  SPEED_OF_LIGHT_MPS,
  IDEAL_SIGNAL_ASSUMPTIONS,
  convertTime,
  distanceFromTravelTime,
  analyzeTimingError
} from '../math/index.js';

const UNIT_CONFIG = {
  s: { label: 'Seconds (s)', short: 's', math: '\\mathrm{s}', max: 0.1, step: 1e-9 },
  ms: { label: 'Milliseconds (ms)', short: 'ms', math: '\\mathrm{ms}', max: 100, step: 1e-6 },
  us: { label: 'Microseconds (μs)', short: 'μs', math: '\\mu\\mathrm{s}', max: 1000, step: 1e-3 },
  ns: { label: 'Nanoseconds (ns)', short: 'ns', math: '\\mathrm{ns}', max: 1000, step: 1 }
};

const cleanNumeric = (value) => Number(value.toPrecision(12));
const formatTimeValue = (value) => Number(value.toPrecision(10)).toString();

export default function Step2SignalTravelTime({ level }) {
  const [unit, setUnit] = useState('us');
  const [elapsedSeconds, setElapsedSeconds] = useState(1e-6); // 1 μs default to highlight ~299.79 m
  const [txTimeSeconds, setTxTimeSeconds] = useState(0);
  const [timingErrorUs, setTimingErrorUs] = useState(1); // 1 μs error demonstration

  const unitMeta = UNIT_CONFIG[unit];

  const elapsedTime = useMemo(
    () => cleanNumeric(convertTime(elapsedSeconds, 's', unit)),
    [elapsedSeconds, unit]
  );
  const txTime = useMemo(
    () => cleanNumeric(convertTime(txTimeSeconds, 's', unit)),
    [txTimeSeconds, unit]
  );
  const receptionSeconds = useMemo(
    () => txTimeSeconds + elapsedSeconds,
    [txTimeSeconds, elapsedSeconds]
  );
  const receptionTime = useMemo(
    () => cleanNumeric(convertTime(receptionSeconds, 's', unit)),
    [receptionSeconds, unit]
  );
  const distanceMeters = useMemo(
    () => distanceFromTravelTime(elapsedSeconds, 's'),
    [elapsedSeconds]
  );

  const elapsedSliderMax = Math.max(unitMeta.max, elapsedTime);
  const txSliderMax = Math.max(unitMeta.max, txTime);

  const oneMicrosecondDemo = useMemo(() => analyzeTimingError(1, 'us'), []);
  const customErrorDemo = useMemo(
    () => analyzeTimingError(timingErrorUs, 'us'),
    [timingErrorUs]
  );

  const handleUnitChange = (nextUnit) => {
    setUnit(nextUnit);
  };

  const handleReset = () => {
    setUnit('us');
    setElapsedSeconds(1e-6);
    setTxTimeSeconds(0);
    setTimingErrorUs(1);
  };

  const formatMeters = (m) => {
    if (m >= 1000) {
      return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${(m / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 })} km)`;
    }
    return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m`;
  };

  const mathFormulas = useMemo(() => {
    const dtDisplay = formatTimeValue(elapsedTime);
    const trDisplay = formatTimeValue(receptionTime);
    const tsDisplay = formatTimeValue(txTime);
    const dDisplay = Number(distanceMeters.toFixed(2)).toLocaleString('en-US');

    return {
      elapsed: `\\Delta t = t_r - t_s = ${trDisplay}\\,${unitMeta.math} - ${tsDisplay}\\,${unitMeta.math} = ${dtDisplay}\\,${unitMeta.math}`,
      distance: `d = c \\cdot \\Delta t = 299{,}792{,}458\\text{ m/s} \\times ${elapsedSeconds.toExponential(3)}\\text{ s} = ${dDisplay}\\text{ m}`
    };
  }, [elapsedTime, receptionTime, txTime, unitMeta.math, elapsedSeconds, distanceMeters]);

  const visualization = (
    <div>
      <div className="gps-card-header-row">
        <div>
          <h2 className="gps-card-title">Signal Transmission Diagram</h2>
          <p className="gps-card-subtitle">
            Electromagnetic wave propagating at c = 299,792,458 m/s from Satellite to Receiver.
          </p>
        </div>
        <span className="gps-pill-value">{formatMeters(distanceMeters)}</span>
      </div>

      {/* SVG Signal Transmission Visualization */}
      <div className="gps-signal-stage">
        <svg
          viewBox="0 0 560 200"
          className="gps-signal-svg"
          role="img"
          aria-label="Satellite transmitting a radio signal to a GPS receiver"
        >
          {/* Satellite Node */}
          <g transform="translate(75, 85)">
            <circle r="28" fill="var(--bg-primary)" stroke="var(--accent-primary)" strokeWidth="2" />
            <rect x="-8" y="-8" width="16" height="16" rx="3" fill="var(--accent-primary)" />
            <line x1="-20" y1="0" x2="-10" y2="0" stroke="var(--accent-primary)" strokeWidth="2.5" />
            <line x1="10" y1="0" x2="20" y2="0" stroke="var(--accent-primary)" strokeWidth="2.5" />
            <text x="0" y="-38" textAnchor="middle" className="gps-marker-label">
              Satellite
            </text>
            <text x="0" y="46" textAnchor="middle" className="gps-axis-tick">
              t_s = {formatTimeValue(txTime)} {unitMeta.short}
            </text>
          </g>

          {/* Signal Path & Wavefront Arcs */}
          <line
            x1="110"
            y1="85"
            x2="450"
            y2="85"
            stroke="var(--accent-primary)"
            strokeWidth="2"
            strokeDasharray="6 5"
          />
          <path d="M 145 65 Q 160 85 145 105" fill="none" stroke="var(--accent-primary)" strokeWidth="1.8" opacity="0.55" />
          <path d="M 225 58 Q 245 85 225 112" fill="none" stroke="var(--accent-primary)" strokeWidth="1.8" opacity="0.7" />
          <path d="M 310 52 Q 335 85 310 118" fill="none" stroke="var(--accent-primary)" strokeWidth="1.8" opacity="0.85" />
          <path d="M 395 58 Q 415 85 395 112" fill="none" stroke="var(--accent-primary)" strokeWidth="1.8" />

          {/* Travel Time & Distance Callout */}
          <g transform="translate(280, 32)">
            <rect
              x="-95"
              y="-14"
              width="190"
              height="24"
              rx="8"
              fill="var(--bg-primary)"
              stroke="var(--border-color)"
            />
            <text x="0" y="2" textAnchor="middle" className="gps-svg-pill-text">
              Δt = {formatTimeValue(elapsedTime)} {unitMeta.short} • c = 299,792,458 m/s
            </text>
          </g>

          <g transform="translate(280, 152)">
            <rect
              x="-115"
              y="-14"
              width="230"
              height="24"
              rx="8"
              fill="var(--bg-primary)"
              stroke="var(--accent-primary)"
            />
            <text x="0" y="2" textAnchor="middle" className="gps-svg-pill-text">
              d = c·Δt = {Number(distanceMeters.toFixed(2)).toLocaleString('en-US')} m
            </text>
          </g>

          {/* Receiver Node */}
          <g transform="translate(485, 85)">
            <circle r="24" fill="var(--accent-primary)" stroke="var(--bg-primary)" strokeWidth="2.5" />
            <circle r="7" fill="var(--bg-primary)" />
            <text x="0" y="-38" textAnchor="middle" className="gps-marker-label">
              Receiver
            </text>
            <text x="0" y="46" textAnchor="middle" className="gps-axis-tick">
              t_r = {formatTimeValue(receptionTime)} {unitMeta.short}
            </text>
          </g>
        </svg>
      </div>

      {/* Prominent 1-Microsecond Timing Error Demonstration */}
      <div className="gps-highlight-banner" style={{ marginTop: '0.85rem' }}>
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <div className="gps-highlight-title">
            1 Microsecond (1 μs) Timing Error = {oneMicrosecondDemo.distanceErrorRounded2} m Distance Error
          </div>
          <p className="gps-body-text" style={{ marginTop: '0.2rem' }}>
            Because light travels at {SPEED_OF_LIGHT_MPS.toLocaleString('en-US')} m/s, an error of just{' '}
            <strong>1 μs (10⁻⁶ s)</strong> shifts the computed distance by{' '}
            <strong>{oneMicrosecondDemo.distanceErrorMeters} m</strong> (≈ 299.79 m)—nearly three football fields!
          </p>
        </div>
      </div>

      {/* Explicit Idealized Model Disclaimer */}
      <div className="gps-assumption-note" style={{ marginTop: '0.75rem' }}>
        <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>
          <strong>Simplified Model Assumption:</strong> {IDEAL_SIGNAL_ASSUMPTIONS.note} Real-world GPS
          receivers must also account for clock bias, atmospheric delays, and relativistic effects.
        </span>
      </div>
    </div>
  );

  const controls = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.65rem' }}>
        Signal Timing Controls (SI Units)
      </h3>

      <div className="gps-unit-tabs" role="tablist" aria-label="Time units">
        {Object.entries(UNIT_CONFIG).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={unit === key}
            className={`gps-unit-pill ${unit === key ? 'active' : ''}`}
            onClick={() => handleUnitChange(key)}
          >
            {cfg.short}
          </button>
        ))}
      </div>

      <div className="gps-slider-stack" style={{ marginTop: '0.85rem' }}>
        <label className="gps-slider-item">
          <span>
            Elapsed Travel Time (Δt):{' '}
            <strong>
              {formatTimeValue(elapsedTime)} {unitMeta.short}
            </strong>
          </span>
          <input
            type="range"
            min={0}
            max={elapsedSliderMax}
            step={unitMeta.step}
            value={elapsedTime}
            onChange={(e) => setElapsedSeconds(convertTime(Number(e.target.value), unit, 's'))}
          />
        </label>

        <label className="gps-slider-item">
          <span>
            Transmission Timestamp (t<sub>s</sub>):{' '}
            <strong>
              {formatTimeValue(txTime)} {unitMeta.short}
            </strong>
          </span>
          <input
            type="range"
            min={0}
            max={txSliderMax}
            step={unitMeta.step}
            value={txTime}
            onChange={(e) => setTxTimeSeconds(convertTime(Number(e.target.value), unit, 's'))}
          />
        </label>

        <label className="gps-slider-item">
          <span>
            Explore Timing Error (Δt<sub>err</sub>): <strong>{timingErrorUs} μs</strong> →{' '}
            <strong>{customErrorDemo.distanceErrorRounded2.toLocaleString('en-US')} m</strong> error
          </span>
          <input
            type="range"
            min={0}
            max={10}
            step={0.5}
            value={timingErrorUs}
            onChange={(e) => setTimingErrorUs(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );

  const equations = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Live Mathematical Equations
      </h3>
      <div className="gps-math-stack">
        <div className="gps-math-box">
          <MathView math={mathFormulas.elapsed} displayMode />
        </div>
        <div className="gps-math-box">
          <MathView math={mathFormulas.distance} displayMode />
        </div>
      </div>
    </div>
  );

  const results = (
    <div>
      <h3 className="gps-card-title" style={{ marginBottom: '0.6rem' }}>
        Live Calculation Summary
      </h3>
      <div className="gps-metrics-grid">
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Transmission (t_s)</span>
          <span className="gps-metric-val">
            {formatTimeValue(txTime)} {unitMeta.short}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Reception (t_r)</span>
          <span className="gps-metric-val">
            {formatTimeValue(receptionTime)} {unitMeta.short}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Elapsed Time (Δt)</span>
          <span className="gps-metric-val">
            {formatTimeValue(elapsedTime)} {unitMeta.short}
          </span>
        </div>
        <div className="gps-metric-tile">
          <span className="gps-metric-label">Calculated Distance (d)</span>
          <span className="gps-metric-val">{formatMeters(distanceMeters)}</span>
        </div>
      </div>
    </div>
  );

  return (
    <GPSLessonLayout
      stepCode="GPS 02 • Step 2"
      title="Determine Distance Using Signal Travel Time"
      learningObjective="Compute the physical distance between a satellite and receiver from electromagnetic signal travel time Δt = t_r − t_s using d = cΔt, and quantify how sensitive GPS is to clock timing errors."
      basicExplanation="GPS satellites broadcast radio signals that travel at the speed of light, c = 299,792,458 m/s. If we know when a signal left the satellite (t_s) and when it arrived at the receiver (t_r), multiplying the elapsed time Δt by c gives the distance."
      advancedExplanation="Under the idealized assumption of synchronized clocks and vacuum propagation, range is the linear map d(Δt) = c·Δt with derivative dd/d(Δt) = c ≈ 2.998 × 10⁸ m/s. Consequently, clock precision at the nanosecond scale is required to achieve sub-metre ranging accuracy."
      visualization={visualization}
      controls={controls}
      equations={equations}
      results={results}
      keyObservation="Because c = 299,792,458 m/s is enormous, even a 1-microsecond (10⁻⁶ s) timing error produces 299.79 m of distance error, whereas 1 nanosecond (10⁻⁹ s) corresponds to ~0.30 m."
      conclusion="Measuring signal travel time converts a timing measurement into a distance—but we must keep clocks extraordinarily accurate, and a single distance still only places us on a circle."
      questions={[
        {
          question: 'Why must GPS clocks be extremely precise?',
          hint: 'Radio signals travel at nearly 300,000 km/s. Even tiny fractions of a second translate into large distance errors.'
        },
        {
          question: 'What happens if measured time is incorrect by just one microsecond?',
          hint: 'Using Δd = c × 10⁻⁶ s, the calculated distance is off by 299.792458 metres (≈ 299.79 m)—enough to put a car on the wrong street or highway.'
        }
      ]}
      onReset={handleReset}
      controlledLevel={level}
    />
  );
}
