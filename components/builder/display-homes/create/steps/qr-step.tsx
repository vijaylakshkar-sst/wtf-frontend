import Link from "next/link";
import { HomeIcon } from "@/components/icons";
import { createDisplayHomeSteps } from "@/components/builder/display-homes/create/workflow-data";
import { StepShell } from "@/components/builder/display-homes/create/step-shell";

export function QrStep() {
  return (
    <StepShell step={createDisplayHomeSteps[4]}>
      <div className="create-home-qr-preview">
        <span><HomeIcon size={36} /></span>
        <h3>Draft preview only</h3>
        <p>This workflow does not save a display home or create a QR code. Your entered data is held only in this page and will be lost when you leave.</p>
      </div>
      <div className="create-home-qr-bottom-actions">
        <Link className="create-home-secondary create-home-add-product" href="/builder">
          <HomeIcon size={15} />
          Back to Dashboard
        </Link>
      </div>
    </StepShell>
  );
}
