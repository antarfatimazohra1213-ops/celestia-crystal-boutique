import { useState } from "react";
import { Bell, CheckCheck, RefreshCw, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { useNotifications } from "@/lib/notification-center";
import { buildOrderTrackingPath } from "@/lib/order-request";
import { AdminShell } from "@/components/admin/admin-shell";
import AdminPushSettings from "@/components/admin-push-settings";
import { useI18n } from "@/lib/i18n";

export function NotificationHistory({ admin = false }: { admin?: boolean }) {
  const center = useNotifications();
  const { lang, tr } = useI18n();
  const ar = lang === "ar";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const items = admin ? [
    ...(center.admin?.orders.items ?? []).map((n) => ({ ...n, category: "orders" as const, title: `${tr("New order", "طلب جديد")} · ${n.reference}`, detail: `${n.customerName} · ${n.summary}`, href: `/admin/orders?search=${encodeURIComponent(n.reference)}` })),
    ...(center.admin?.site.items ?? []).map((n) => ({ ...n, category: "site" as const, title: ar ? "تم تحديث الموقع" : n.title, detail: "", href: n.link })),
  ] : (center.customer?.notifications ?? []).map((n) => ({ ...n, category: "customer" as const, title: `${n.reference} · ${n.status === "accepted" ? (ar ? "مقبول" : "Accepted") : (ar ? "مرفوض" : "Rejected")}`, detail: n.rejectionReason ?? "", href: buildOrderTrackingPath(n.reference, n.token) }));
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  async function read(selected: Array<{ id: string; readAt: string | null; category: "customer" | "orders" | "site" }>) {
    setBusy(true); setError("");
    try {
      for (const category of ["customer", "orders", "site"] as const) {
        const ids = selected.filter((n) => n.category === category && n.readAt === null).map((n) => n.id);
        if (ids.length) { await center.mark(category, ids); }
      }
    } catch { setError(ar ? "تعذر تحديث الإشعارات" : "Could not update notifications. Try again."); }
    finally { setBusy(false); }
  }
  return <section aria-label={tr("Notification history", "سجل الإشعارات")}>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <span className="inline-flex items-center gap-2 font-semibold"><Bell className="h-5 w-5" />{center.unread} {ar ? "غير مقروء" : "unread"}</span>
      <div className="flex gap-2"><Button variant="ghost" size="icon" title={tr("Refresh notifications", "تحديث الإشعارات")} aria-label={tr("Refresh notifications", "تحديث الإشعارات")} onClick={center.refresh}><RefreshCw /></Button>
        <Button variant="secondary" disabled={busy || !items.some((n) => n.readAt === null)} onClick={() => void read(items)}><CheckCheck />{ar ? "قراءة الكل" : "Mark all as read"}</Button></div>
    </div>
    {center.loading && <p role="status">{ar ? "جار التحميل…" : "Loading notifications…"}</p>}
    {(center.error || error) && <p role="alert" className="mb-3 text-sm text-destructive">{error || tr("Notifications could not load. Please refresh.", "تعذّر تحميل الإشعارات. يرجى التحديث.")}</p>}
    {!center.loading && !center.error && items.length === 0 && <p className="py-8 text-muted-foreground">{ar ? "لا توجد إشعارات بعد" : "No notifications yet."}</p>}
    <ul className="divide-y divide-border">
      {items.map((n) => <li key={n.id} className={`py-4 ${n.readAt === null ? "bg-secondary/40" : ""}`}>
        <div className="flex items-start gap-3 px-3">
          <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.readAt === null ? "bg-destructive" : "bg-border"}`} />
          <div className="min-w-0 flex-1"><p className="break-words font-semibold">{n.title}</p>{n.detail && <p className="mt-1 break-words text-sm text-muted-foreground">{n.detail}</p>}<time className="mt-2 block text-xs text-muted-foreground" dateTime={n.createdAt}>{new Date(n.createdAt).toLocaleString(ar ? "ar-DZ" : "en-GB")}</time>
            <Link href={n.href} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-foreground"><ExternalLink className="h-3 w-3" />{ar ? "عرض التفاصيل" : "View details"}</Link>
          </div>
          {n.readAt === null && <Button variant="ghost" size="icon" disabled={busy} aria-label={tr("Mark as read", "تحديد كمقروء")} title={tr("Mark as read", "تحديد كمقروء")} onClick={() => void read([n])}><CheckCheck /></Button>}
        </div>
      </li>)}
    </ul>
  </section>;
}

export default function NotificationsPage() {
  const { lang } = useI18n();
  return <div className="mx-auto max-w-3xl px-5 py-10"><h1 className="mb-6 text-4xl">{lang === "ar" ? "الإشعارات" : "Notifications"}</h1><NotificationHistory /></div>;
}

export function AdminNotificationsPage() {
  const { tr } = useI18n();
  return <AdminShell title={tr("Notifications", "الإشعارات")} subtitle={tr("Order alerts and website activity.", "تنبيهات الطلبات ونشاط الموقع.")} next="/admin/notifications"><AdminPushSettings /><NotificationHistory admin /></AdminShell>;
}