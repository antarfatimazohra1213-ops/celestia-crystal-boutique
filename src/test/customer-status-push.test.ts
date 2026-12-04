import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ deliver: vi.fn(), from: vi.fn() }));
vi.mock("@/lib/store.server", () => ({ deliverPush: mocks.deliver }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.from } }));
import { sendCustomerOrderStatusPush } from "@/lib/customer-status-push.server";

describe("customer status push privacy and deduplication", () => {
  beforeEach(() => { mocks.deliver.mockReset(); mocks.from.mockReset(); });

  it("does not attempt delivery when the order has no subscribed devices", async () => {
    mocks.from.mockImplementation((table: string) => {
      if (table === "customer_orders") {
        return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: "order-1", reference: "CEL-1234567890ABCDEF", updated_at: "2026-12-04T13:00:00Z" } }) }) }) };
      }
      return { select: () => ({ eq: async () => ({ data: [] }) }) };
    });
    expect(await sendCustomerOrderStatusPush("order-1", "accepted")).toEqual({ pushServiceAccepted: 0, removedExpired: 0, failed: 0 });
    expect(mocks.deliver).not.toHaveBeenCalled();
  });

  it("uses a private tracking-center destination and a status-event-specific tag", async () => {
    const row = { id: "subscription-1", encrypted_subscription: "encrypted" };
    mocks.from.mockImplementation((table: string) => {
      if (table === "customer_orders") {
        return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: "order-1", reference: "CEL-1234567890ABCDEF", updated_at: "2026-12-04T13:00:00Z" } }) }) }) };
      }
      return { select: () => ({ eq: async () => ({ data: [row] }) }) };
    });
    mocks.deliver.mockResolvedValue({ pushServiceAccepted: 1, removedExpired: 0, failed: 0 });
    await sendCustomerOrderStatusPush("order-1", "rejected");
    expect(mocks.deliver).toHaveBeenCalledWith([row], expect.objectContaining({
      url: "/order-tracking",
      tag: "celestia-customer-order-order-1-2026-12-04T13:00:00Z",
      body周四: "CEL-1234567890ABCDEF: Rejected · مرفوض",
    }), expect.any(Function), expect.any(Function));
  });
});
