"use client";

//JJQR - AI (2026-12-01) - why: "Include PTR in print" (see lib/ptr-print.ts). One tick can cover several documents (the completed view).
import { useState } from "react";
import { isPtrOn, setPtr, type PtrKind } from "@/lib/ptr-print";

export function PtrTick({ bookingId, kinds }: { bookingId: string; kinds: PtrKind[] }) {
  const [on, setOn] = useState(() => kinds.every((k) => isPtrOn(bookingId, k)));
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-sm text-label-md text-on-surface">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => {
          setPtr(bookingId, kinds, e.target.checked);
          setOn(e.target.checked);
        }}
        className="h-5 w-5 accent-primary"
      />
      Include PTR in print
    </label>
  );
}
//JJQR - END
