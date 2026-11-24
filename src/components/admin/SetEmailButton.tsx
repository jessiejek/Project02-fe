"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FormAlert } from "@/components/ui/FormAlert";
import { hintStyles, inputStyles, labelStyles } from "@/components/ui/fieldStyles";
import { setStaffEmail } from "@/app/actions/setStaffEmail";

//JJQR - AI (Nov 24, 2026) - Admin support: change a Staff or Doctor member's sign-in email (beside "Set password").
export function SetEmailButton({ staffId, name, currentEmail, className }: { staffId: string; name: string; currentEmail?: string; className?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [doneEmail, setDoneEmail] = useState<string | null>(null);

  function close() {
    const changed = doneEmail !== null;
    setOpen(false);
    setEmail("");
    setError("");
    setDoneEmail(null);
    if (changed) router.refresh();
  }

  async function save() {
    setError("");
    if (!email.trim()) return setError("Type the new email.");
    setSaving(true);
    const r = await setStaffEmail(staffId, email).catch(() => ({ success: false as const, error: "The email could not be changed. Try again." }));
    setSaving(false);
    if (!r.success) return setError(r.error);
    setDoneEmail(r.email);
  }

  return (
    <>
      <Button type="button" variant="secondary" className={className} onClick={() => setOpen(true)}>Change email</Button>
      <Modal
        isOpen={open}
        onClose={close}
        title="Change sign-in email"
        footer={
          doneEmail ? (
            <Button type="button" onClick={close}>Done</Button>
          ) : (
            <>
              <Button type="button" variant="secondary" onClick={close} disabled={saving}>Cancel</Button>
              <Button type="button" onClick={save} loading={saving}>Change email</Button>
            </>
          )
        }
      >
        {doneEmail ? (
          <p className="text-body-md text-on-surface">{name} now signs in with {doneEmail}. Any computer they were signed in on is signed out.</p>
        ) : (
          <form className="space-y-md" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <p className={hintStyles}>{currentEmail ? `Now: ${currentEmail}. ` : ""}{name} will sign in with the new email and the same password. Any computer they are signed in on is signed out.</p>
            {error && <FormAlert>{error}</FormAlert>}
            <div className="space-y-xs">
              <label htmlFor="se-new" className={labelStyles}>New email</label>
              <input id="se-new" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className={inputStyles()} />
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
//JJQR - END
