import { describe, expect, it } from "vitest";
import { buildOrderAssistantContext, ORDER_ASSISTANT_POLICIES, type AssistantOrder } from "@/lib/order-assistant-policy";

const order: AssistantOrder = {
  reference: "CEL-1234567890ABCDEF",
  status: "rejected",
  created_at: "2026-12-04T12:00:00Z",
  updated_at: "2026-12-04T13:00:00Z",
  items: [{ gameSlug: "genshin-impact", gameName: "Genshin Impact", itemLabel: "60 Genesis Crystals", quantity: 1, playerId: "812345678", server: "Asia", platform: null, unitDzd: null, lineTotalDzd: null }],
  known_subtotal_dzd: 0,
  requested_total_dzd: null,
  unpriced_count: 1,
  payment_method: "baridimob",
  payment_time: "12:30",
  rejection_reason: "Receipt could not be verified",
  customer_language: "en",
  note: "Please check my receipt",
};

describe("private order assistant grounding", () => {
  it("includes only the verified order status and its recorded rejection reason", () => {
    const context = buildOrderAssistantContext(order, [{ status: "rejected", changedAt: order.updated_at }], true);
    expect(context.order).toMatchObject({ reference: order.reference, status: "rejected", rejectionReason: "Receipt could not be verified", hasPaymentProof: true, requestedTotalDzd: null });
    expect(context.order.items[0]).toMatchObject({ playerId: "812345678", quantity: 1 });
  });

  it("hides a previous rejection reason after the order is accepted again", () => {
    const context = buildOrderAssistantContext({ ...order, status: "accepted" }, [], false);
    expect(context.order.status).toBe("accepted");
    expect(context.order.rejectionReason).toBeNull();
  });

  it("keeps an unpriced total unknown rather than calling it free", () => {
    const context = buildOrderAssistantContext(order, [], false);
    expect(context.order.requestedTotalDzd).toBeNull();
    expect(context.order.unpricedCount).toBe(1);
  });

  it("states the concrete password, payment, and no-guarantee policies", () => {
    expect(ORDER_ASSISTANT_POLICIES).toContain("BaridiMob, CCP, and Binance");
    expect(ORDER_ASSISTANT_POLICIES).toContain("Never request passwords");
    expect(ORDER_ASSISTANT_POLICIES).toContain("Do not promise delivery times, refunds, cancellations, changes, stock, or payment confirmation");
  });
});
