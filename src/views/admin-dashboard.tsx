import { Clock, ShoppingBag, TrendingUp, Wallet, Star } from "lucide-react";
import { Link } from "@/lib/router-compat";
import AdminOrderNotifications from "@/components/admin-order-notifications";
import { AdminShell } from "@/components/admin/admin-shell";
import { useAdminOverview } from "@/lib/admin-client";
import { formatDZD, usePageMeta } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { NotificationHistory } from "@/views/notifications";

const when = (iso: string, lang: string): string => new Intl.DateTimeFormat(lang === "ar" ? "ar-DZ" : "en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

function Overview(): React.JSX.Element {
  const { tr, t, lang } = useI18n();
  const statusLabel = (status: string): string => {
    switch (status) {
      case "pending": return t.orders.pending;
      case "accepted": return t.orders.accepted;
      case "processing": return t.orders.processing;
      case "completed": return t.orders.completed;
      case "rejected": return t.orders.rejected;
      default: return status;
    }
  };
  const reviewLabel = (status: string): string => status === "approved" ? t.reviews.approved : status === "pending" ? t.reviews.pending : t.reviews.rejected;
  const query = useAdminOverview();
  if (query.isLoading) {
    return <p className="py-10 text-center text-sm text-muted-foreground">{tr("Loading statistics…", "جارٍ تحميل الإحصاءات…")}</p>;
  }
  if (query.data === undefined) {
    return <p role="alert" className="soft-card rounded-3xl p-7 text-center text-sm">{tr("Statistics could not load.", "تعذّر تحميل الإحصاءات.")} <button type="button" className="underline" onClick={() => void query.refetch()}>{tr("Try again", "حاول مجددًا")}</button></p>;
  }
  const d = query.data;
  const cards = [
    { label: tr("Total orders", "إجمالي الطلبات"), value: String(d.totalOrders), Icon: ShoppingBag, href: "/admin/orders", id: "total" },
    { label: tr("Pending orders", "الطلبات قيد الانتظار"), value: String(d.byStatus.pending), Icon: Clock, href: "/admin/orders", id: "pending" },
    { label: tr("Completed sales", "المبيعات المكتملة"), value: formatDZD(d.completedSalesDzd, lang), Icon: TrendingUp, href: "/admin/orders", id: "sales" },
    { label: tr("Open order value", "قيمة الطلبات المفتوحة"), value: formatDZD(d.openValueDzd, lang), Icon: Wallet, href: "/admin/orders", id: "open" },
    { label: tr("Orders in last 7 days", "الطلبات خلال آخر 7 أيام"), value: String(d.ordersLast7Days), Icon: ShoppingBag, href: "/admin/orders", id: "week" },
    { label: tr("Reviews awaiting approval", "الآراء بانتظار الموافقة"), value: String(d.pendingReviews), Icon: Star, href: "/admin/reviews", id: "reviews" },
  ];
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, Icon, href, id }) => (
          <Link key={id} href={href} className="soft-card rounded-3xl p-5 transition hover:-translate-y-0.5" data-testid={`stat-${id}`}>
            <span className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Icon className="h-4 w-4 text-[hsl(var(--rose))]" />{label}</span>
            <span className="mt-2 block text-3xl font-bold text-[hsl(var(--wine))]">{value}</span>
          </Link>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{tr("Sales use the priced part of each order. Items with “price on request” are not counted.", "تُحسب المبيعات من العناصر ذات السعر المحدد في كل طلب. لا تُحتسب العناصر التي سعرها حسب الطلب.")}</p>

      <section className="soft-card mt-6 rounded-3xl p-5">
        <h2 className="text-xl">{tr("Orders by status", "الطلبات حسب الحالة")}</h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {Object.entries(d.byStatus).map(([status, n]) => (
            <div key={status} className="rounded-2xl bg-secondary/60 p-3 text-center">
              <p className="text-xs font-semibold text-muted-foreground">{statusLabel(status)}</p>
              <p className="mt-1 text-2xl font-bold text-[hsl(var(--wine))]">{n}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card rounded-3xl p-5">
          <h2 className="text-xl">{tr("Recent activity", "النشاط الأخير")}</h2>
          {d.activity.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{tr("No order activity yet.", "لا يوجد نشاط للطلبات حتى الآن.")}</p> : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {d.activity.map((a) => (
                <li key={`${a.reference}-${a.at}-${a.status}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2.5">
                  <span className="min-w-0"><span className="block truncate font-semibold">{a.reference}</span><span className="block truncate text-xs text-muted-foreground">{a.customer}</span></span>
                  <span className="text-end"><span className="block text-xs font-bold text-[hsl(var(--wine))]">{statusLabel(a.status)}</span><span className="block text-xs text-muted-foreground">{when(a.at, lang)}</span></span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="soft-card rounded-3xl p-5">
          <h2 className="text-xl">{tr("Latest reviews", "أحدث الآراء")}</h2>
          {d.recentReviews.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{tr("No reviews yet.", "لا توجد آراء حتى الآن.")}</p> : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {d.recentReviews.map((r) => (
                <li key={r.at} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2.5">
                  <span className="min-w-0 truncate">{"★".repeat(r.rating)} <span className="text-muted-foreground">{r.name ?? tr("Anonymous", "مجهول الاسم")}</span></span>
                  <span className="text-xs text-muted-foreground">{reviewLabel(r.status)} · {when(r.at, lang)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <AdminOrderNotifications />
      <section className="mt-8 border-t border-border pt-6"><h2 className="mb-4 text-xl">{tr("Notification center", "مركز الإشعارات")}</h2><NotificationHistory admin /></section>
    </>
  );
}

export default function AdminDashboardPage(): React.JSX.Element {
  const { tr } = useI18n();
  usePageMeta(tr("Admin overview", "نظرة عامة للإدارة"), tr("CELESTIA administrator dashboard.", "لوحة تحكم مسؤول سيليستيا."), "CELESTIA");
  return (
    <AdminShell title={tr("Overview", "نظرة عامة")} subtitle={tr("Orders, sales and recent activity across CELESTIA.", "الطلبات والمبيعات والنشاط الأخير في سيليستيا.")} next="/admin">
      <Overview />
    </AdminShell>
  );
}
