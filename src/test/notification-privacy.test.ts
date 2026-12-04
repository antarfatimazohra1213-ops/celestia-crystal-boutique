import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ find: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.from } }));
vi.mock("@/lib/store.server", () => ({ findOrderByToken: mocks.find, orderLines: () => [], hashToken: () => "verified-hash", sendNotificationSignal: async () => {}, sendAdminNotificationSignal: async () => {} }));
import { listCustomerNotifications, markCustomerNotificationsRead } from "@/lib/notifications.server";

function chain(result: unknown) {
  const calls: Array<[string, ...unknown[]]> = [];
  const query: Record<string, unknown> = { then: (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve) };
  for (const method of ["select", "update", "in", "is", "order", "limit"]) {
    query[method] = (...args: unknown[]) => { calls.push([method, ...args]); return query; };
  }
  return { query, calls };
}

describe("customer notification access and history", () => {
  beforeEach(() => { mocks.find.mockReset(); mocks.from.mockReset(); });
  it("returns no notifications or live topics for a wrong private token", async () => {
    mocks.find.mockResolvedValue(null);
    expect(await listCustomerNotifications([{ reference: "CEL-1234567890ABCDEF", token: "wrong" }])).toEqual({ unreadCount: 0, notifications: [], topics: [] });
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("preserves the rejection reason from that event, even after the order changes", async () => {
    mocks.find.mockResolvedValue({ id: "owned-order", reference: "CEL-1234567890ABCDEF", rejection_reason: "Different later reason", status: "accepted" });
    const rows = chain({ data: [{ id: "notice", order_id: "owned-order", status: "rejected", rejection_reason: "Original rejection reason", read_at: null, created_at: "2026-12-04T12:00:00Z" }], error: null });
    const count = chain({ count: 301, error: null });
    mocks.from.mockReturnValueOnce(rows.query).mockReturnValueOnce(count.query);
    const data = await listCustomerNotifications([{ reference: "CEL-1234567890ABCDEF", token: "verified" }]);
    expect(data).toMatchObject({ unreadCount: 301, notifications: [{ rejectionReason: "Original rejection reason", currentStatus: "accepted" }] });
    expect(rows.calls).toContainEqual(["in", "order_id", ["owned-order"]]);
  });
  it("marks only notifications belonging to the token-verified order", async () => {
    mocks.find.mockResolvedValue({ id: "owned-order", reference: "CEL-1234567890ABCDEF", rejection_reason: null, status: "accepted" });
    const q = chain({ error: null }); mocks.from.mockReturnValue(q.query);
    await markCustomerNotificationsRead({ orders: [{ reference: "CEL-1234567890ABCDEF", token: "verified" }], ids: ["notice"] });
    expect(q.calls).toContainEqual(["in", "order_id", ["owned-order"]]);
    expect(q.calls).toContainEqual(["in", "id", ["notice"]]);
    expect(q.calls).toContainEqual(["is", "read_at", null]);
  });
});