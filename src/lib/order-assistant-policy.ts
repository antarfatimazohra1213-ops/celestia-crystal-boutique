import type { Json } from "@/integrations/supabase/types";
import type { OrderStatus } from "@/lib/store.server";
import { orderLines } from "@/lib/store.server";

export const ORDER_ASSISTANT_POLICIES = [
  "New requests begin as Pending and are reviewed personally by Celestia.",
  "Accepted means Celestia accepted the request. Processing means work is underway. Completed means Celestia marked fulfillment complete. Rejected means the request is not proceeding; include the recorded rejection reason when one exists.",
  "Prices and availability are reviewed before fulfillment. The checkout total is an estimate until Celestia confirms the final price. Unpriced packages are not free.",
  "BaridiMob, CCP, and Binance payments are reviewed manually. Payment time is supplied by the customer. A payment receipt can be uploaded on the tracking page; report only whether this order has one.",
  "Never request passwords, verification codes, login tokens, or other account secrets. Only player ID and required server or platform details are needed.",
  "Do not promise delivery times, refunds, cancellations, changes, stock, or payment confirmation. Those policies are not stated here; direct the customer to Celestia support for those questions.",
  "Celestia is an independent Algerian store and is not affiliated with game publishers.",
].join("\n");

export type AssistantOrder = {
  reference: string;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items: Json;
  known_subtotal_dzd: number;
  requested_total_dzd: number | null;
  unpriced_count: number;
  payment_method: "baridimob" | "ccp" | "binance" | null;
  payment_time: string | null;
  rejection_reason: string | null;
  customer_language: string | null;
  note: string | null;
};

export function buildOrderAssistantContext(
  order: AssistantOrder,
  history: Array<{ status: OrderStatus; changedAt: string }>,
  hasPaymentProof: boolean,
) {
  return {
    order: {
      reference: order.reference,
      status: order.status,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      items: orderLines(order.items),
      knownSubtotalDzd: order.known_subtotal_dzd,
      requestedTotalDzd: order.requested_total_dzd,
      unpricedCount: order.unpriced_count,
      paymentMethod: order.payment_method,
      paymentTime: order.payment_time,
      hasPaymentProof,
      rejectionReason: order.status === "rejected" ? order.rejection_reason : null,
      customerLanguage: order.customer_language,
      customerNote: order.note,
      statusHistory: history,
    },
  };
}
