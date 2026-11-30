import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { useNavigate } from 'react-router';
import {
  granitoLevel,
  PROTEIN_RANGE,
  TRAINING_HINT,
  TRAINING_LABEL,
  TRAININGS,
} from '../../domain/recommend';
import { useDocumentTitle } from '../../app/useDocumentTheme';
import type { Training } from '../../domain/recommend';
import type { LocationId } from '../../domain/types';
import { useLocations } from '../../queries/catalog';
import { useProfile } from '../../stores/profile';
import { Button } from '../../ui/Button';
import { Granito } from '../../ui/Granito';
import { IconCheck, IconChevronLeft } from '../../ui/icons';
import { BranchPicker } from './BranchPicker';
import { TrainingArt } from './TrainingArt';
import styles from './QuizScreen.module.css';

const STEPS = 3;
const MARKS = [40, 30, 20, 10] as const;

/**
 * Post-gym quiz: what you trained → how much protein (Granito rises and gets wilder) → where you
 * pick up → "Para ti". Optional: "Saltar" is always there and nothing here blocks ordering.
 */
export function QuizScreen() {
  const navigate = useNavigate();
  const profile = useProfile();
  const locations = useLocations();
  const [step, setStep] = useState(0);
  const [training, setTraining] = useState<Training | null>(profile.today?.training ?? null);
  const [grams, setGrams] = useState(profile.today?.proteinMin ?? 30);
  const [locationId, setLocationId] = useState<LocationId | null>(profile.locationId);
  const heading = useRef<HTMLHeadingElement>(null);
  useDocumentTitle(
    `${['¿Qué entrenaste hoy?', '¿Cuánta proteína?', '¿Dónde recoges?'][step]} (${step + 1} de ${STEPS}) · Grano`,
  );

  // Each step moves focus to its question, so screen readers start there.
  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  const pickup = locationId ?? locations.data?.[0]?.id ?? null;

  const finish = () => {
    if (training) profile.setToday({ training, proteinMin: grams });
    if (pickup) profile.setLocation(pickup);
    navigate('/menu');
  };

  const skip = () => {
    if (profile.locationId) navigate('/menu');
    else setStep(2);
  };

  const canContinue = step === 0 ? training !== null : step === 1 ? true : pickup !== null;
  const next = () => (step < STEPS - 1 ? setStep(step + 1) : finish());
  const back = () => (step > 0 ? setStep(step - 1) : navigate(-1));

  return (
    <div className={styles.page} data-step={step}>
      <header className={styles.top}>
        <p className={styles.progress}>
          {step + 1} de {STEPS}
        </p>
        {step < 2 && (
          <button type="button" className={styles.skip} onClick={skip}>
            Saltar
          </button>
        )}
        <div className={styles.bars} aria-hidden="true">
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} className={styles.bar} data-done={i <= step || undefined} />
          ))}
        </div>
      </header>

      <main className={styles.main}>
        {step === 0 && (
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>
              <h1 ref={heading} tabIndex={-1} className={styles.question}>
                ¿Qué entrenaste hoy?
              </h1>
            </legend>
            <div className={styles.cards}>
              {TRAININGS.map((option) => (
                <label
                  key={option}
                  className={styles.card}
                  data-checked={training === option || undefined}
                >
                  <input
                    type="radio"
                    name="training"
                    className={styles.radio}
                    checked={training === option}
                    onChange={() => setTraining(option)}
                  />
                  {training === option && (
                    <span className={styles.check} aria-hidden="true">
                      <IconCheck />
                    </span>
                  )}
                  <span className={styles.cardArt}>
                    <TrainingArt training={option} />
                  </span>
                  <span className={styles.cardLabel}>{TRAINING_LABEL[option]}</span>
                  <span className={styles.cardHint}>{TRAINING_HINT[option]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {step === 1 && <ProteinStep grams={grams} onChange={setGrams} heading={heading} />}

        {step === 2 && (
          <section className={styles.step} aria-labelledby="quiz-location">
            <h1 id="quiz-location" ref={heading} tabIndex={-1} className={styles.question}>
              ¿Dónde recoges?
            </h1>
            <BranchPicker value={pickup} onChange={setLocationId} />
          </section>
        )}
      </main>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.back}
          onClick={back}
          aria-label={step === 0 ? 'Salir del cuestionario' : 'Paso anterior'}
        >
          <IconChevronLeft />
        </button>
        <Button variant="primary" size="lg" block onClick={next} disabled={!canContinue}>
          {step < STEPS - 1 ? `Continuar · ${step + 1}/${STEPS}` : 'Ver menú para ti'}
        </Button>
      </div>
    </div>
  );
}

interface ProteinStepProps {
  grams: number;
  onChange: (grams: number) => void;
  heading: RefObject<HTMLHeadingElement | null>;
}

const toGrams = (t: number) => {
  const { min, max, step } = PROTEIN_RANGE;
  const clamped = Math.min(1, Math.max(0, t));
  return min + Math.round((clamped * (max - min)) / step) * step;
};

/**
 * Granito takes the whole screen and climbs from behind the bottom bar as the grams grow; the
 * number and his mood ride on his head. The real control is the range input on the right rail
 * (arrow keys, "30 gramos, con todo"); dragging on Granito is a pointer shortcut to the same value.
 */
function ProteinStep({ grams, onChange, heading }: ProteinStepProps) {
  const level = granitoLevel(grams);
  const rise = (grams - PROTEIN_RANGE.min) / (PROTEIN_RANGE.max - PROTEIN_RANGE.min);
  const previousLevel = useRef(level.level);
  const rail = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // A short buzz when he changes mood (where the phone can).
  useEffect(() => {
    if (previousLevel.current === level.level) return;
    previousLevel.current = level.level;
    navigator.vibrate?.(10);
  }, [level.level]);

  const fromPointer = (clientY: number) => {
    const box = rail.current?.getBoundingClientRect();
    if (box) onChange(toGrams(1 - (clientY - box.top) / box.height));
  };

  return (
    <section className={styles.proteinStep} aria-labelledby="quiz-protein">
      <h1 id="quiz-protein" ref={heading} tabIndex={-1} className={styles.question}>
        ¿Cuánta proteína?
      </h1>
      <p className={styles.sub}>Por pedido. Arrastra a Granito hacia arriba.</p>

      <div
        className={styles.stage}
        style={{ '--rise': rise } as CSSProperties}
        // One drag handler for the whole stage (Granito and the rail): the same on iPhone,
        // Android and desktop. Safari only moves a native range from its exact thumb.
        onPointerDown={(event) => {
          event.preventDefault();
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          fromPointer(event.clientY);
        }}
        onPointerMove={(event) => dragging.current && fromPointer(event.clientY)}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
      >
        <div className={styles.granitoClimb} aria-hidden="true">
          <p className={styles.onHead}>
            <span className={styles.levelLabel}>{level.label}</span>
            <span className={styles.bubble}>{grams} g</span>
          </p>
          <span key={level.level} className={styles.squash}>
            <Granito mood={level.level} size="var(--size-granito-stage)" />
          </span>
        </div>

        <div ref={rail} className={styles.rail}>
          <div className={styles.track} aria-hidden="true">
            <span className={styles.trackFill} />
            <span className={styles.thumb} />
          </div>
          {MARKS.map((mark) => (
            <span
              key={mark}
              aria-hidden="true"
              className={styles.mark}
              data-active={grams >= mark || undefined}
              style={
                {
                  '--at': (mark - PROTEIN_RANGE.min) / (PROTEIN_RANGE.max - PROTEIN_RANGE.min),
                } as CSSProperties
              }
            >
              {mark} g
            </span>
          ))}
          <input
            type="range"
            className={styles.slider}
            min={PROTEIN_RANGE.min}
            max={PROTEIN_RANGE.max}
            step={PROTEIN_RANGE.step}
            value={grams}
            aria-label="Gramos de proteína"
            aria-valuetext={`${grams} gramos, ${level.label.toLocaleLowerCase('es-MX')}`}
            onChange={(event) => onChange(Number(event.target.value))}
          />
        </div>
      </div>
    </section>
  );
}
