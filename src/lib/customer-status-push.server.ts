import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { deliverPush, type OrderStatus, type PushDeliveryResult } from "@/lib/store.server";

const LABELS: Record<OrderStatus, { en: string; ar: string }> = {
  pending: { en: "Pending", ar: "قيد الانتظار" },
  accepted: { en: "Accepted", ar: "مقبول" },
  rejected: { en: "Rejected", ar: "مرفوض" },
  processing: { en: "Processing", ar: "قيد التنفيذ" },
  completed: { en: "Completed", ar: "مكتمل" },
};

export async function sendCustomerOrderStatusPush(
  orderId: string,
  status: OrderStatus,
): Promise<PushDeliveryResult> {
  const empty: PushDeliveryResult = { pushServiceAccepted: 0, removedExpired: 0, failed: 0 };
  const [{ data: order }, { data: rows }] = await Promise.all([
    supabaseAdmin
      .from("customer_orders")
      .select("id, reference, updated_at")
      .eq("id", orderId)
      .maybeSingle(),
    supabaseAdmin.from("customer_order_push_subscriptions").select("*").eq("order_id", orderId),
  ]);
  if (order === null || rows === null || rows.length === 0) {
    return empty;
  }
  const label = LABELS[status];
  return deliverPush(
    rows,
    {
      title: "Celestia · Order update / تحديث الطلب",
      body: `${order.reference}: ${label.en} · ${label.ar}`,
      tag: `celestia-customer-order-${order.id}-${order.updated_at}`,
      url: "/order-tracking",
    },
    async (id) => {
      await supabaseAdmin.from("customer_order_push_subscriptions").delete().eq("id", id);
    },
    async (id) => {
      await supabaseAdmin
        .from("customer_order_push_subscriptions")
        .update({ last_sent_at: new Date().toISOString() })
        .eq("id", id);
    },
  );
}
