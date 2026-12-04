//JJQR - AI (2026-12-01) - why: owner: web must print like the desktop: one receipt for the Admin and the front desk, same words as the desktop's ReceiptDocument.
import { escapeHtml, printHtml } from "@/lib/print";
import { queryBookingById } from "@/lib/data/bookings";

export interface ReceiptData {
  bookingId: string;
  orNumber: string | null;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  amount: number;
  paymentStatus: string;
}

export function printReceipt(r: ReceiptData): boolean {
  return printHtml(
    `Receipt ${r.orNumber ?? r.bookingId}`,
    `<h1>Official Receipt</h1>
     <p class="meta">${escapeHtml(r.orNumber ?? "—")}</p>
     <div class="card">
       <p><strong>Patient:</strong> <strong class="pt">${escapeHtml(r.patientName)}</strong></p>
       <p><strong>Doctor:</strong> ${escapeHtml(r.doctorName)}</p>
       <p><strong>Date:</strong> ${escapeHtml(r.appointmentDate)}</p>
       <p><strong>Amount:</strong> ₱${escapeHtml(String(r.amount))}</p>
       <p><strong>Payment:</strong> ${escapeHtml(r.paymentStatus)}</p>
     </div>`,
    { kind: "receipt" },
  );
}

/** Loads the visit and prints its receipt; false when the visit can't be read. Call it inside printAfterLoading (iPad). */
export async function printReceiptForBooking(bookingId: string, paid: { amount: number; orNumber: string }): Promise<boolean> {
  const b = await queryBookingById(null, bookingId);
  if (!b) return false;
  return printReceipt({
    bookingId,
    orNumber: b.payments?.or_number ?? paid.orNumber,
    patientName: [b.patients?.first_name, b.patients?.last_name].filter(Boolean).join(" "),
    doctorName: b.doctors?.staff_accounts?.full_name ?? "",
    appointmentDate: b.appointment_date,
    amount: paid.amount,
    paymentStatus: b.payments?.status ?? "Paid",
  });
}
//JJQR - END
