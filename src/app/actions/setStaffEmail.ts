"use server";

import { api, ApiError } from "@/lib/api/client";
import { getServerSession } from "@/lib/auth/session";

export type SetEmailResult = { success: true; email: string } | { success: false; error: string };

//JJQR - AI (Nov 24, 2026) - owner: the Admin can change a Staff or Doctor member's sign-in email (support, typos, a new address). The server ends their sessions so they sign in again with the new one.
export async function setStaffEmail(staffId: string, email: string): Promise<SetEmailResult> {
  const session = await getServerSession();
  if (session?.role !== "Admin") return { success: false, error: "Only an admin can change an email." };
  const clean = (email ?? "").trim();
  if (!clean) return { success: false, error: "Type the new email." };
  try {
    const r = await api.put<{ email?: string }>(`/api/staff-accounts/${staffId}/email`, { email: clean });
    return { success: true, email: r?.email ?? clean.toLowerCase() };
  } catch (e) {
    return { success: false, error: e instanceof ApiError ? e.message : "The email could not be changed. Try again." };
  }
}
//JJQR - END
