//JJQR - AI (2026-12-01) - why: the doctor's "Print as" picks for a visit's certificate, so a reprint looks the same (no database column; kept while this browser tab is open, like the desktop keeps them while the app runs).
import type { DiagnosisLayout } from "@/lib/print-forms-html";

interface CertLayouts { diagnosisLayout?: DiagnosisLayout; recommendationsLayout?: DiagnosisLayout }

export function setCertLayouts(bookingId: string, v: CertLayouts): void {
  try { sessionStorage.setItem("cert-layouts:" + bookingId, JSON.stringify(v)); } catch { /* not kept */ }
}

export function getCertLayouts(bookingId: string): CertLayouts {
  try {
    const v = JSON.parse(sessionStorage.getItem("cert-layouts:" + bookingId) ?? "{}") as CertLayouts;
    const ok = (x: unknown): x is DiagnosisLayout => x === "lines" || x === "paragraph";
    return { diagnosisLayout: ok(v.diagnosisLayout) ? v.diagnosisLayout : undefined, recommendationsLayout: ok(v.recommendationsLayout) ? v.recommendationsLayout : undefined };
  } catch {
    return {};
  }
}
//JJQR - END
