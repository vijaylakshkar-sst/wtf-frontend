"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import { BuilderShell } from "@/components/builder/builder-shell";
import { ArrowIcon } from "@/components/icons";
import { CreateStepper } from "@/components/builder/display-homes/create/create-stepper";
import { ClassificationStep } from "@/components/builder/display-homes/create/steps/classification-step";
import { DetailsStep } from "@/components/builder/display-homes/create/steps/details-step";
import { FloorPlanStep } from "@/components/builder/display-homes/create/steps/floor-plan-step";
import { QrStep } from "@/components/builder/display-homes/create/steps/qr-step";
import { RoomsStep } from "@/components/builder/display-homes/create/steps/rooms-step";
import { createDisplayHomeSteps, type CreateDisplayHomeStepId } from "@/components/builder/display-homes/create/workflow-data";

type CreateDisplayHomeStepProps = {
  onValidityChange?: (isValid: boolean) => void;
  validationAttempt?: number;
} & Record<string, unknown>;

type CreateDisplayHomeStepComponent = ComponentType<CreateDisplayHomeStepProps>;

const stepComponents: Record<CreateDisplayHomeStepId, CreateDisplayHomeStepComponent> = {
  details: DetailsStep,
  classification: ClassificationStep,
  "floor-plan": FloorPlanStep,
  rooms: RoomsStep,
  qr: QrStep,
};

export function CreateDisplayHomePage() {
  const [activeStep, setActiveStep] = useState<CreateDisplayHomeStepId>("details");
  const [isDetailsStepValid, setIsDetailsStepValid] = useState(true);
  const [isClassificationStepValid, setIsClassificationStepValid] = useState(true);
  const [isFloorPlanStepValid, setIsFloorPlanStepValid] = useState(true);
  const [detailsValidationAttempt, setDetailsValidationAttempt] = useState(0);
  const [classificationValidationAttempt, setClassificationValidationAttempt] = useState(0);
  const [floorPlanValidationAttempt, setFloorPlanValidationAttempt] = useState(0);
  const [isRoomStepConfirmOpen, setIsRoomStepConfirmOpen] = useState(false);

  const activeIndex = createDisplayHomeSteps.findIndex((step) => step.id === activeStep);
  const nextStep = useMemo(
    () => createDisplayHomeSteps[Math.min(activeIndex + 1, createDisplayHomeSteps.length - 1)]?.id,
    [activeIndex],
  );
  const previousStep = useMemo(
    () => createDisplayHomeSteps[Math.max(activeIndex - 1, 0)]?.id,
    [activeIndex],
  );

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "If you refresh, the current selection data will be lost before you save it.";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const goToNextStep = () => {
    if (!nextStep) {
      return;
    }

    if (activeStep === "details" && !isDetailsStepValid) {
      setDetailsValidationAttempt((value) => value + 1);
      return;
    }

    if (activeStep === "classification" && !isClassificationStepValid) {
      setClassificationValidationAttempt((value) => value + 1);
      return;
    }

    if (activeStep === "floor-plan" && !isFloorPlanStepValid) {
      setFloorPlanValidationAttempt((value) => value + 1);
      return;
    }

    if (activeStep === "rooms") {
      setIsRoomStepConfirmOpen(true);
      return;
    }

    setActiveStep(nextStep);
  };

  const confirmRoomStepNext = () => {
    if (!nextStep) {
      return;
    }

    setIsRoomStepConfirmOpen(false);
    setActiveStep(nextStep);
  };

  const cancelRoomStepNext = () => {
    setIsRoomStepConfirmOpen(false);
  };

  const renderActiveStep = () => {
    const ActiveStep = stepComponents[activeStep];

    if (activeStep === "details") {
      return <ActiveStep onValidityChange={setIsDetailsStepValid} validationAttempt={detailsValidationAttempt} />;
    }

    if (activeStep === "classification") {
      return <ActiveStep onValidityChange={setIsClassificationStepValid} validationAttempt={classificationValidationAttempt} />;
    }

    if (activeStep === "floor-plan") {
      return <ActiveStep onValidityChange={setIsFloorPlanStepValid} validationAttempt={floorPlanValidationAttempt} />;
    }

    return <ActiveStep />;
  };

  return (
    <BuilderShell>
      <section className="builder-main create-home-main">
        <div
          className="create-home-shell wide"
          style={{ maxWidth: "none", width: "100%" }}
        >
          <header className="create-home-header">
            <div className="create-home-breadcrumb">
              <Link href="/builder/display-homes">Create display home</Link>
              <ArrowIcon size={16} />
              <span>{createDisplayHomeSteps[activeIndex].eyebrow} of {createDisplayHomeSteps.length}: {createDisplayHomeSteps[activeIndex].title}</span>
            </div>
            <CreateStepper activeStep={activeStep} />
          </header>
          <div className="create-home-workflow-stage">
            {renderActiveStep()}
          </div>
          {activeStep !== "qr" ? (
            <footer className="create-home-workflow-actions">
              <button disabled={activeIndex === 0} onClick={() => setActiveStep(previousStep)} type="button">
                <span aria-hidden="true">&#8592;</span> Back
              </button>
              <button
                className="create-home-primary"
                disabled={activeIndex === createDisplayHomeSteps.length - 1}
                onClick={goToNextStep}
                type="button"
              >
                Next step <ArrowIcon size={15} />
              </button>
            </footer>
          ) : null}
        </div>
      </section>

      {isRoomStepConfirmOpen ? (
        <div className="staff-modal-overlay" onClick={cancelRoomStepNext} role="presentation">
          <section
            aria-labelledby="room-step-confirm-title"
            aria-modal="true"
            className="staff-modal create-home-confirm-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <header>
                <span>i</span>
              <div>
                <h2 id="room-step-confirm-title">Continue to draft review?</h2>
                <p>This workflow does not save the display home or generate a QR code yet.</p>
              </div>
            </header>

            <div className="staff-modal-form">
              <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>
                Your manually entered room list will stay in this browser step only. Continue to review the draft preview?
              </p>
            </div>

            <footer>
              <button onClick={cancelRoomStepNext} type="button">
                Not yet
              </button>
              <button className="primary" onClick={confirmRoomStepNext} type="button">
                Continue to review
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </BuilderShell>
  );
}
