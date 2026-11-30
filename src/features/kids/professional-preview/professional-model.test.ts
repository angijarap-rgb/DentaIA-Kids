import { describe, expect, it } from "vitest";
import { appointmentTypeLabel, demoProf, severityLabel, severityTone } from "./model";

describe("ProfessionalPreview model", () => {
  it("demoProf fixture has required fields", () => {
    expect(demoProf.professional.id).toBeTruthy();
    expect(demoProf.professional.copNumber).toBeTruthy();
    expect(demoProf.professional.verificationStatus).toBe("pending");
    expect(demoProf.patients.length).toBeGreaterThan(0);
    expect(demoProf.evaluations.length).toBeGreaterThan(0);
  });

  it("all evaluations reference an existing patient", () => {
    const patientIds = new Set(demoProf.patients.map(p => p.id));
    demoProf.evaluations.forEach(e => {
      expect(patientIds.has(e.patientId)).toBe(true);
    });
  });

  it("all notes reference an existing patient and evaluation", () => {
    const patientIds = new Set(demoProf.patients.map(p => p.id));
    const evalIds = new Set(demoProf.evaluations.map(e => e.id));
    demoProf.notes.forEach(n => {
      expect(patientIds.has(n.patientId)).toBe(true);
      expect(evalIds.has(n.evaluationId)).toBe(true);
    });
  });

  it("all appointments reference an existing patient", () => {
    const patientIds = new Set(demoProf.patients.map(p => p.id));
    demoProf.appointments.forEach(a => {
      expect(patientIds.has(a.patientId)).toBe(true);
    });
  });

  it("appointmentTypeLabel covers all types", () => {
    expect(appointmentTypeLabel.first_visit).toBeTruthy();
    expect(appointmentTypeLabel.followup).toBeTruthy();
    expect(appointmentTypeLabel.emergency).toBeTruthy();
  });

  it("severityLabel and severityTone cover all severities", () => {
    const severities = ["observacion", "leve", "moderado", "severo"] as const;
    severities.forEach(s => {
      expect(severityLabel[s]).toBeTruthy();
      expect(severityTone[s]).toBeTruthy();
    });
  });

  it("demo professional is NOT verified", () => {
    expect(demoProf.professional.verificationStatus).not.toBe("verified");
  });

  it("fixture includes at least one requires_correction evaluation", () => {
    expect(demoProf.evaluations.some(e => e.status === "requires_correction")).toBe(true);
  });

  it("requires_correction evaluation has a note explaining the reason", () => {
    const e = demoProf.evaluations.find(e => e.status === "requires_correction");
    expect(e?.note).toBeTruthy();
  });
});
