import React, { useState, useEffect } from 'react';
import {
  Grid,
  Navigation,
  MoveRight,
  RotateCw,
  Target,
  Sparkles,
  Crosshair,
  FlipHorizontal,
  Repeat,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Binary
} from 'lucide-react';
import Step1CoordinateBoard from './steps/Step1CoordinateBoard';
import Step2DirectionVector from './steps/Step2DirectionVector';
import Step3VectorMovement from './steps/Step3VectorMovement';
import Step4RotationMatrix from './steps/Step4RotationMatrix';
import Step5PocketDirections from './steps/Step5PocketDirections';
import Step6DotProductAlignment from './steps/Step6DotProductAlignment';
import Step7PocketEntry from './steps/Step7PocketEntry';
import Module2Step1Reflection from './steps/Module2Step1Reflection';
import Module2Step2BoundaryStrike from './steps/Module2Step2BoundaryStrike';
import Module2Step3MultipleRebounds from './steps/Module2Step3MultipleRebounds';
import Module3Step1ReflectionPatterns from './steps/Module3Step1ReflectionPatterns';
import Module3Step2TrajectoryPatterns from './steps/Module3Step2TrajectoryPatterns';
import Module3Step3UnfoldedBoard from './steps/Module3Step3UnfoldedBoard';
import './CarromLens.css';

const CARROM_STEPS = [
  {
    id: 1,
    shortTitle: '1. Coordinate Board',
    title: 'Step 1: Understanding the Carrom Board as a Coordinate System',
    icon: Grid,
    basicSummary:
      'Turn a 10 × 10 carrom board into an (x, y) coordinate grid with (0, 0) at the bottom-left corner, and drag the coin and striker to see their position vectors.',
    advancedSummary:
      'Embed the 10 × 10 carrom board into [0, 10] × [0, 10] ⊂ ℝ² with corner pockets P₁–P₄ and represent coin C and striker S as 2D column vectors.'
  },
  {
    id: 2,
    shortTitle: '2. Striker → Coin Direction',
    title: 'Step 2: Determine the Direction from Striker to Coin',
    icon: Navigation,
    basicSummary:
      'Subtract the striker position from the coin position (d = C − S) to find the direction arrow, straight-line distance, and length-1 unit aim vector.',
    advancedSummary:
      'Compute the relative displacement vector d = C − S, its Euclidean L₂ norm ||d||₂ = √(dx² + dy²), and the normalized unit direction vector d̂ = d / ||d||₂.'
  },
  {
    id: 3,
    shortTitle: '3. Vector Addition Movement',
    title: 'Step 3: Represent Coin Movement Using Vector Addition',
    icon: MoveRight,
    basicSummary:
      'Move the coin step by step by adding a displacement Δr = [Δx, Δy]ᵀ at each click, tracing the straight-line trajectory across the board.',
    advancedSummary:
      'Apply repeated vector addition Cₙ = Cₙ₋₁ + Δr (and closed-form Cₙ = C₀ + nΔr for constant Δr) inside [0, 10]² without collision physics.'
  },
  {
    id: 4,
    shortTitle: '4. Rotation Matrices',
    title: 'Step 4: Explore the Direction of Motion Using Rotation Matrices',
    icon: RotateCw,
    basicSummary:
      'Turn the initial movement vector [1, 0] or [0, 1] by any angle θ using a 2×2 rotation matrix R(θ), and watch the coin step along the rotated direction.',
    advancedSummary:
      'Compute d_θ = R(θ)d₀ with R(θ) = [[cos θ, −sin θ], [sin θ, cos θ]] and trace successive positions Cₙ = C₀ + n d_θ within [0, 10]².'
  },
  {
    id: 5,
    shortTitle: '5. Pocket Directions',
    title: 'Step 5: In Which Pocket Can the Coin Go?',
    icon: Target,
    basicSummary:
      'Compute the direction vector, Euclidean distance, unit direction, and angle from the coin to all four corner pockets, and compare the nearest and farthest targets.',
    advancedSummary:
      'For each corner pocket Pᵢ, compute dᵢ = Pᵢ − C, Dᵢ = ‖dᵢ‖₂, unit vector d̂ᵢ = dᵢ / ‖dᵢ‖₂, and quadrant-accurate direction angle θᵢ = atan2(dᵢy, dᵢx).'
  },
  {
    id: 6,
    shortTitle: '6. Dot Product Alignment',
    title: 'Step 6: Identify the Best-Aligned Pocket Using Dot Product',
    icon: Sparkles,
    basicSummary:
      'Pick a movement angle θ and use the dot product between the rotated direction d_θ and each pocket direction d̂ᵢ to find which pocket aligns best.',
    advancedSummary:
      'Evaluate cos φᵢ = d̂ᵢ · d_θ and φᵢ = cos⁻¹(d̂ᵢ · d_θ) across all pockets, highlighting the pocket(s) maximizing alignment d̂ᵢ · d_θ.'
  },
  {
    id: 7,
    module: 1,
    shortTitle: '7. Pocket Entry Check',
    title: 'Module 1, Step 7: Will the Coin Actually Enter the Pocket?',
    icon: Crosshair,
    basicSummary:
      'Check if the coin is close enough to a pocket’s capture radius r along its forward path, or if it misses or sits behind the coin.',
    advancedSummary:
      'Decompose dᵢ into dᵢ∥ = (dᵢ · d_θ)d_θ and dᵢ⊥ = dᵢ − dᵢ∥; verify entry via hᵢ = ||dᵢ⊥||₂ ≤ r and forward projection dᵢ · d_θ > 0.'
  },
  {
    id: 8,
    module: 2,
    shortTitle: 'M2.1 Boundary Reflection',
    title: 'Module 2, Step 1: What Happens When the Coin Strikes a Boundary?',
    icon: FlipHorizontal,
    basicSummary:
      'See how hitting a vertical or horizontal wall flips one component of the coin’s direction vector using a reflection matrix.',
    advancedSummary:
      'Apply vertical reflection M_v = [[-1, 0], [0, 1]] and horizontal reflection M_h = [[1, 0], [0, -1]] to compute d′ = M d_θ.'
  },
  {
    id: 9,
    module: 2,
    shortTitle: 'M2.2 Strike Intersection',
    title: 'Module 2, Step 2: Where Will the Coin Strike the Boundary?',
    icon: Target,
    basicSummary:
      'Find the exact point B where the coin hits a wall first, then trace its reflected path after the bounce.',
    advancedSummary:
      'Solve parametric ray C(t) = C₀ + t d_θ for the smallest forward t > 0 hitting x=0,10 or y=0,10 to find B and C′(t) = B + t d′.'
  },
  {
    id: 10,
    module: 2,
    shortTitle: 'M2.3 Multiple Rebounds',
    title: 'Module 2, Step 3: Explore Multiple Rebounds',
    icon: Repeat,
    basicSummary:
      'Watch the coin bounce across multiple walls and see how each bounce multiplies reflection matrices together.',
    advancedSummary:
      'Compute successive forward boundary intersections, apply M₁, M₂, …, Mₖ, and inspect cumulative matrix M_cum = Mₖ⋯M₁ (e.g. M_h M_v = −I).'
  },
  {
    id: 11,
    module: 3,
    shortTitle: 'M3.1 Reflection Patterns',
    title: 'Module 3, Step 1: Recognize Patterns in Successive Reflection Matrices',
    icon: Sparkles,
    basicSummary:
      'Build sequences of vertical and horizontal bounces to see why two identical bounces cancel out and order does not matter.',
    advancedSummary:
      'Discover M_v² = I, M_h² = I, M_v M_h = M_h M_v = −I, and d_final = [(−1)^m a, (−1)^n b]^T.'
  },
  {
    id: 12,
    module: 3,
    shortTitle: 'M3.2 Trajectory Patterns',
    title: 'Module 3, Step 2: Discover Geometrical Patterns in Trajectories',
    icon: Repeat,
    basicSummary:
      'Explore symmetric, periodic, and non-periodic bounce patterns on a pocket-free board and learn what periodic motion truly means.',
    advancedSummary:
      'Compare trajectories across angles and starting positions; verify complete state periodicity (C = C₀ AND d = d₀).'
  },
  {
    id: 13,
    module: 3,
    shortTitle: 'M3.3 Unfolded Prediction',
    title: 'Module 3, Step 3: Predict Periodicity Using Unfolded Boards & Slopes',
    icon: Target,
    basicSummary:
      'Unfold the carrom board like a mirror grid to predict whether a shot repeats using rational vs. irrational slopes.',
    advancedSummary:
      'Map trajectories onto unfolded lattice C_{p,q} = [x₀+20p, y₀+20q] with slope m = q/p and exact reflection counts 2(|p|+|q|).'
  }
];

export default function CarromLensModule({ level: controlledLevel, isAdvanced: propIsAdvanced }) {
  const [lessonStep, setLessonStep] = useState(1);
  const [level, setLevel] = useState(() => {
    if (typeof window === 'undefined') return 'basic';
    return localStorage.getItem('sportlens_level') || localStorage.getItem('mathlens_level') || 'basic';
  });

  useEffect(() => {
    const handleLevelChange = (e) => {
      if (e.detail) {
        setLevel(e.detail);
      } else {
        setLevel(localStorage.getItem('sportlens_level') || localStorage.getItem('mathlens_level') || 'basic');
      }
    };
    window.addEventListener('sportlens_level_change', handleLevelChange);
    window.addEventListener('mathlens_level_change', handleLevelChange);
    return () => {
      window.removeEventListener('sportlens_level_change', handleLevelChange);
      window.removeEventListener('mathlens_level_change', handleLevelChange);
    };
  }, []);

  const isAdvanced =
    typeof propIsAdvanced === 'boolean'
      ? propIsAdvanced
      : controlledLevel
      ? controlledLevel === 'advanced'
      : level === 'advanced';
  const activeStepMeta = CARROM_STEPS[lessonStep - 1];
  const progressPct = (lessonStep / CARROM_STEPS.length) * 100;

  const handlePrevLesson = () => {
    setLessonStep((prev) => Math.max(1, prev - 1));
  };

  const handleNextLesson = () => {
    setLessonStep((prev) => Math.min(CARROM_STEPS.length, prev + 1));
  };

  return (
    <div className="math-step-view carrom-lab-root">
      {/* Lab Masthead */}
      <div className="step-header-box carrom-header-box">
        <div className="carrom-header-top">
          <div>
            <div className="carrom-eyebrow-row">
              <span className="badge-tag-mini">CarromLens • Interactive Vector Geometry Lab</span>
              <span className={`carrom-level-badge ${isAdvanced ? 'advanced' : 'basic'}`}>
                {isAdvanced ? (
                  <Binary size={12} aria-hidden="true" />
                ) : (
                  <GraduationCap size={12} aria-hidden="true" />
                )}
                <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
              </span>
            </div>
            <h1 className="step-heading carrom-main-title">
              CarromLens — Exploring Linear Algebra Through Carrom
            </h1>
          </div>

          <div
            className="carrom-progress-summary"
            aria-label={`Lesson progress: step ${lessonStep} of ${CARROM_STEPS.length}`}
          >
            <span className="carrom-progress-text">
              Step <strong>{lessonStep}</strong> of <strong>{CARROM_STEPS.length}</strong>
            </span>
            <div
              className="carrom-progress-track"
              role="progressbar"
              aria-valuenow={lessonStep}
              aria-valuemin={1}
              aria-valuemax={CARROM_STEPS.length}
            >
              <div className="carrom-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <p className="step-description carrom-header-desc">
          Explore how position vectors, vector subtraction, Euclidean norms, unit direction vectors, vector
          addition, rotation matrices, pocket directions, and dot-product alignment describe coin and striker motion on a 10 × 10 carrom board.
        </p>

        {/* 6-Step Interactive Tab Bar */}
        <div className="carrom-stepper-bar" role="tablist" aria-label="CarromLens 6-step lesson sequence">
          {CARROM_STEPS.map((st) => {
            const Icon = st.icon;
            const isActive = lessonStep === st.id;
            const isCompleted = lessonStep > st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => setLessonStep(st.id)}
                className={`sub-chapter-pill carrom-step-pill ${isActive ? 'active' : ''} ${
                  isCompleted ? 'completed' : ''
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{st.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Internal Step Context Banner & Prev/Next Controls */}
      <div className="carrom-lesson-banner">
        <div className="carrom-lesson-banner-text">
          <h2 className="carrom-lesson-title">{activeStepMeta.title}</h2>
          <p className="carrom-lesson-desc">
            {isAdvanced ? activeStepMeta.advancedSummary : activeStepMeta.basicSummary}
          </p>
        </div>

        <div className="carrom-lesson-nav" aria-label="Internal lesson step navigation">
          <button
            type="button"
            className="carrom-nav-btn"
            onClick={handlePrevLesson}
            disabled={lessonStep <= 1}
            aria-label="Previous lesson step"
          >
            <ChevronLeft size={15} aria-hidden="true" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="carrom-nav-btn primary"
            onClick={handleNextLesson}
            disabled={lessonStep >= CARROM_STEPS.length}
            aria-label="Next lesson step"
          >
            <span>Next</span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Active Interactive Step Workspace */}
      <div className="carrom-stage-body">
        {lessonStep === 1 && <Step1CoordinateBoard isAdvanced={isAdvanced} />}
        {lessonStep === 2 && <Step2DirectionVector isAdvanced={isAdvanced} />}
        {lessonStep === 3 && <Step3VectorMovement isAdvanced={isAdvanced} />}
        {lessonStep === 4 && <Step4RotationMatrix isAdvanced={isAdvanced} />}
        {lessonStep === 5 && <Step5PocketDirections isAdvanced={isAdvanced} />}
        {lessonStep === 6 && <Step6DotProductAlignment isAdvanced={isAdvanced} />}
        {lessonStep === 7 && <Step7PocketEntry isAdvanced={isAdvanced} />}
        {lessonStep === 8 && <Module2Step1Reflection isAdvanced={isAdvanced} />}
        {lessonStep === 9 && <Module2Step2BoundaryStrike isAdvanced={isAdvanced} />}
        {lessonStep === 10 && <Module2Step3MultipleRebounds isAdvanced={isAdvanced} />}
        {lessonStep === 11 && <Module3Step1ReflectionPatterns isAdvanced={isAdvanced} />}
        {lessonStep === 12 && <Module3Step2TrajectoryPatterns isAdvanced={isAdvanced} />}
        {lessonStep === 13 && <Module3Step3UnfoldedBoard isAdvanced={isAdvanced} />}
      </div>

      {/* Bottom Internal Lesson Step Navigation */}
      <div className="carrom-bottom-lesson-nav">
        <button
          type="button"
          className="carrom-nav-btn"
          onClick={handlePrevLesson}
          disabled={lessonStep <= 1}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Previous Lesson Step</span>
        </button>

        <span className="carrom-bottom-indicator">
          Lesson {lessonStep} / {CARROM_STEPS.length}: {activeStepMeta.shortTitle}
        </span>

        <button
          type="button"
          className="carrom-nav-btn primary"
          onClick={handleNextLesson}
          disabled={lessonStep >= CARROM_STEPS.length}
        >
          <span>Next Lesson Step</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
