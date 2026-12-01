//JJQR - AI (Nov 20, 2026) E1 — values the doctor should not retype on a medical certificate
export function joinNonBlank(parts: Array<string | null | undefined>, sep = ", "): string {
  return parts.map((p) => (p ?? "").trim()).filter(Boolean).join(sep);
}

export function patientAddressFromProfile(address?: string | null, city?: string | null): string {
  return joinNonBlank([address, city]);
}

export function examinedAtFromClinic(clinicName?: string | null, clinicAddress?: string | null): string {
  return joinNonBlank([clinicName, clinicAddress]);
}

export function diagnosisTextFromConsult(descriptions: string[], assessment?: string | null): string {
  //JJQR - AI (2026-12-01) - why: owner: "diagnosis impressions we have numbers but they are all connected". Several diagnoses were joined with "; " (printed as one paragraph); now each is its own numbered line ("1) ..."), so it opens and prints as a List. One diagnosis stays plain. Same as the desktop.
  const list = descriptions.map((d) => d.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (list.length > 1) return list.map((d, i) => i + 1 + ") " + d.replace(/^[ \t]*(?:[0-9]{1,2}[.)](?![0-9])|•)[ \t]*/, "").trim()).join("\n");
  return list[0] ?? (assessment ?? "").trim();
  //JJQR - END
}

//JJQR - AI (2026-12-01) - why: certificates saved before today hold the visit's diagnoses joined with "; ". When every ";" part IS one of the visit's diagnoses, give each its own numbered line; anything else (her own paragraph) is unchanged. Same as the desktop.
export function splitConnectedDiagnoses(text: string, descriptions: Array<string | null | undefined>): string {
  const norm = (s: string | null | undefined): string => (s ?? "").replace(/\s+/g, " ").trim().toUpperCase();
  if (text.indexOf(";") < 0 || text.trim().indexOf("\n") >= 0) return text;
  const known = descriptions.map(norm).filter(Boolean);
  const parts = text.split(";").map((x) => x.trim()).filter(Boolean);
  return parts.length > 1 && parts.every((x) => known.indexOf(norm(x)) >= 0) ? diagnosisTextFromConsult(parts) : text;
}
//JJQR - END

//JJQR - AI (Nov 20, 2026) E2 — template DiagnosisText is ignored when diagnoses or Assessment already exist
export function shouldApplyTemplateDiagnosis(descriptions: string[], assessment?: string | null): boolean {
  return diagnosisTextFromConsult(descriptions, assessment) === "";
}

//JJQR - AI (Nov 20, 2026) E3 — print sentence is "residing at <address>"; strip a duplicated prefix and dangling commas
export function cleanMedCertAddress(addr: string | null | undefined): string {
  let s = (addr ?? "").trim();
  s = s.replace(/^(residing at\s+)+/i, "").trim();
  s = s.replace(/[,\s]+$/g, "").trim();
  s = s.replace(/,\s*,+/g, ", ");
  return s;
}

//JJQR - AI (Nov 20, 2026) E4 — fee add-on follows a filled/issued certificate, not a checkbox
export function medCertFeeAddOn(opts: {
  certExists: boolean;
  recommendations: string;
  purposeException: string;
  comeBackOn: string;
}): boolean {
  if (opts.certExists) return true;
  return [opts.recommendations, opts.purposeException, opts.comeBackOn].some((s) => s.trim() !== "");
}
//JJQR - END
