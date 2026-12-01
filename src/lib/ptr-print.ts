//JJQR - AI (2026-12-01) - why: owner: web must print like the desktop: "Include PTR in print", OFF by default, on Prescription, Lab Orders and Medical Certificate.
// Kept per visit and per document in THIS browser (the desktop keeps it per computer), so reprints of that visit follow it too.
export type PtrKind = "prescription" | "lab_request" | "medical_certificate";
const KEY = "ptr-print";
const KEEP = 3000; // the newest choices only

function load(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return []; // unreadable = off everywhere
  }
}

export function isPtrOn(bookingId: string | null | undefined, kind: PtrKind): boolean {
  return !!bookingId && typeof window !== "undefined" && load().indexOf(bookingId + "|" + kind) >= 0;
}

export function setPtr(bookingId: string, kinds: PtrKind[], on: boolean): void {
  try {
    let list = load();
    for (const kind of kinds) {
      const key = bookingId + "|" + kind;
      list = list.filter((x) => x !== key);
      if (on) list.push(key);
    }
    localStorage.setItem(KEY, JSON.stringify(list.slice(-KEEP)));
  } catch {
    /* private window: the choice cannot be kept */
  }
}
//JJQR - END
