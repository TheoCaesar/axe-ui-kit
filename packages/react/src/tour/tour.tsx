import {
  CLOSE_ICON_PATH,
  TOUR_CLASS,
  TOUR_LABELS,
  attachTour,
  attachTourStep,
  type FloatingPlacement,
  type TourLabels,
  type TourTarget,
} from "@nexa-ui/core";
import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Button } from "../button/button";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

export interface TourStep {
  /** What to show: a CSS selector, a ref, an element or a function. Without it, the panel is in the middle. */
  target?: TourTarget<Element> | RefObject<Element | null>;
  title?: ReactNode;
  content?: ReactNode;
  /** Which side of the target. */
  placement?: FloatingPlacement;
}

export interface TourProps {
  steps: readonly TourStep[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Which step, from 0. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** After "Done" on the last step. Stopping halfway only calls `onOpenChange`. */
  onFinish?: () => void;
  labels?: Partial<TourLabels>;
}

/** Shows someone around, one part of the screen at a time. */
export function Tour({
  steps,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onFinish,
  labels,
}: TourProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [index, setIndex] = useControllableState({
    value: stepProp,
    defaultValue: defaultStep,
    onChange: onStepChange,
  });
  if (!open || steps.length === 0 || typeof document === "undefined") return null;
  const close = () => {
    setOpen(false);
    // The next time it starts at the beginning.
    setIndex(0);
  };
  return createPortal(
    <TourView
      steps={steps}
      index={Math.min(Math.max(index, 0), steps.length - 1)}
      labels={{ ...TOUR_LABELS, ...labels }}
      onStep={setIndex}
      onClose={close}
      onFinish={() => {
        close();
        onFinish?.();
      }}
    />,
    document.body,
  );
}

interface TourViewProps {
  steps: readonly TourStep[];
  index: number;
  labels: TourLabels;
  onStep: (index: number) => void;
  onClose: () => void;
  onFinish: () => void;
}

function TourView({ steps, index, labels, onStep, onClose, onFinish }: TourViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const step = steps[index]!;
  const last = index === steps.length - 1;
  const next = () => (last ? onFinish() : onStep(index + 1));
  const back = () => {
    if (index > 0) onStep(index - 1);
  };
  const latest = useLatest({ step, next, back, onClose });

  // This one first: it remembers where the focus was before the panel takes it.
  useLayoutEffect(() => {
    if (!rootRef.current) return;
    return attachTour(rootRef.current, { id, doc: document, onClose: () => latest.current.onClose() });
  }, [id, latest]);
  useLayoutEffect(() => {
    if (!panelRef.current || !spotlightRef.current) return;
    const { target, placement } = latest.current.step;
    return attachTourStep(panelRef.current, {
      doc: document,
      spotlight: spotlightRef.current,
      arrow: arrowRef.current,
      target: target && typeof target === "object" && "current" in target ? target.current : target,
      placement,
      onNext: () => latest.current.next(),
      onBack: () => latest.current.back(),
    });
  }, [index, latest]);

  return (
    <div ref={rootRef} className={TOUR_CLASS}>
      <div ref={spotlightRef} className={`${TOUR_CLASS}__spotlight`} />
      {/* A new panel for each step, so that screen readers read it. */}
      <div
        key={index}
        ref={panelRef}
        className={`${TOUR_CLASS}__panel`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={step.title ? `${id}-title` : undefined}
        aria-describedby={`${id}-content`}
        tabIndex={-1}
      >
        <div ref={arrowRef} className={`${TOUR_CLASS}__arrow`} />
        {step.title && (
          <h2 id={`${id}-title`} className={`${TOUR_CLASS}__title`}>
            {step.title}
          </h2>
        )}
        <div id={`${id}-content`} className={`${TOUR_CLASS}__content`}>
          {step.content}
        </div>
        <div className={`${TOUR_CLASS}__footer`}>
          <span className={`${TOUR_CLASS}__progress`}>{labels.progress(index + 1, steps.length)}</span>
          {index > 0 && (
            <Button size="sm" variant="secondary" onClick={back}>
              {labels.back}
            </Button>
          )}
          <Button size="sm" onClick={next}>
            {last ? labels.done : labels.next}
          </Button>
        </div>
        <button type="button" className={`${TOUR_CLASS}__close`} aria-label={labels.close} onClick={onClose}>
          <PathIcon d={CLOSE_ICON_PATH} />
        </button>
      </div>
    </div>
  );
}
