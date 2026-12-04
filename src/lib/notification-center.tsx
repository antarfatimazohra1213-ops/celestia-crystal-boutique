import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/api-client/transport";
import { useUser } from "@/lib/auth";
import { useAdminAccess } from "@/lib/admin-client";
import { readSavedOrderTrackingLinks } from "@/lib/order-tracking";
import { supabase } from "@/integrations/supabase/client";

const base = { id: z.string(), createdAt: z.string(), readAt: z.string().nullable() };
const customerSchema = z.object({ unreadCount: z.number(), topics: z.array(z.string()), notifications: z.array(z.object({ ...base, reference: z.string(), token: z.string(), status: z.string(), rejectionReason: z.string().nullable() })) });
const adminSchema = z.object({ orders: z.object({ unreadCount: z.number(), items: z.array(z.object({ ...base, reference: z.string(), customerName: z.string(), summary: z.string(), status: z.string() })) }), site: z.object({ unreadCount: z.number(), items: z.array(z.object({ ...base, title: z.string(), link: z.string(), kind: z.string() })) }) });
type Center = { admin: z.infer<typeof adminSchema> | undefined; customer: z.infer<typeof customerSchema> | undefined; isAdmin: boolean; unread: number; loading: boolean; error: boolean; refresh: () => void; mark: (category: "orders" | "site" | "customer", ids: string[]) => Promise<void> };
const Context = createContext<Center | null>(null);
const CUSTOMER_KEY = ["customer-notifications"];
const ADMIN_KEY = ["admin-notifications"];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user, isLoaded } = useUser();
  const access = useAdminAccess(isLoaded && user !== null);
  const isAdmin = user !== null && access.data?.authorized === true;
  const qc = useQueryClient();
  const [orders, setOrders] = useState<ReturnType<typeof readSavedOrderTrackingLinks>>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const update = () => { setOrders(readSavedOrderTrackingLinks()); setReady(true); };
    update();
    window.addEventListener("storage", update);
    window.addEventListener("celestia-orders-changed", update);
    return () => { window.removeEventListener("storage", update); window.removeEventListener("celestia-orders-changed", update); };
  }, []);
  const customer = useQuery({ queryKey: [...CUSTOMER_KEY, orders.map((o) => `${o.reference}:${o.token}`).join(",")], enabled: ready && orders.length > 0, queryFn: () => apiRequest("/api/orders/notifications", customerSchema, { method: "POST", body: JSON.stringify({ orders: orders.map(({ reference, token }) => ({ reference, token })) }) }), refetchInterval: 15000, refetchOnWindowFocus: true });
  const admin = useQuery({ queryKey: [...ADMIN_KEY, user?.id], enabled: isAdmin, queryFn: () => apiRequest("/api/admin/notifications", adminSchema), refetchInterval: 15000 });
  const topicKey = [...(orders.length ? customer.data?.topics ?? [] : []), ...(isAdmin && user ? [`celestia:admin:${user.id}`] : [])].sort().join(",");
  useEffect(() => {
    if (!topicKey) { return; }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void qc.invalidateQueries({ queryKey: CUSTOMER_KEY });
        void qc.invalidateQueries({ queryKey: ADMIN_KEY });
        void qc.invalidateQueries({ queryKey: ["/api/admin/order-notifications"] });
        void qc.invalidateQueries({ queryKey: ["admin-overview"] });
      }, 120);
    };
    const channels = topicKey.split(",").map((topic) => {
      let connected = false;
      return supabase.channel(topic, { config: { private: true, broadcast: { replication_ready: true } } }).on("broadcast", { event: "changed" }, refresh).subscribe((status) => {
        if (status === "SUBSCRIBED") {
          const cached = qc.getQueryState(topic.startsWith("celestia:admin:") ? [...ADMIN_KEY, user?.id] : [...CUSTOMER_KEY, orders.map((o) => `${o.reference}:${o.token}`).join(",")]);
          if (connected || (cached && cached.fetchStatus !== "fetching" && Date.now() - cached.dataUpdatedAt > 10000)) { refresh(); }
          connected = true;
        }
      });
    });
    const onPush = (event: MessageEvent) => { if (["celestia-notification", "celestia-admin-notification", "celestia-customer-notification"].includes(event.data?.type)) { refresh(); } };
    navigator.serviceWorker?.addEventListener("message", onPush);
    return () => { clearTimeout(timer); channels.forEach((channel) => { void supabase.removeChannel(channel); }); navigator.serviceWorker?.removeEventListener("message", onPush); };
  }, [topicKey, qc]);
  const refresh = () => { void customer.refetch(); if (isAdmin) { void admin.refetch(); } };
  const mark: Center["mark"] = async (category, ids) => {
    if (category === "customer") {
      const data = await apiRequest("/api/orders/notifications", customerSchema, { method: "POST", body: JSON.stringify({ orders: orders.map(({ reference, token }) => ({ reference, token })), ids }) });
      qc.setQueryData([...CUSTOMER_KEY, orders.map((o) => `${o.reference}:${o.token}`).join(",")], data);
    } else {
      await apiRequest("/api/admin/notifications", z.object({ ok: z.boolean() }), { method: "POST", body: JSON.stringify({ category, ids }) });
      await qc.invalidateQueries({ queryKey: ADMIN_KEY });
      await qc.invalidateQueries({ queryKey: ["/api/admin/order-notifications"] });
    }
  };
  const unread = isAdmin ? (admin.data?.orders.unreadCount ?? 0) + (admin.data?.site.unreadCount ?? 0) : orders.length ? customer.data?.unreadCount ?? 0 : 0;
  return <Context.Provider value={{ admin: isAdmin ? admin.data : undefined, customer: orders.length ? customer.data : undefined, isAdmin, unread, loading: isAdmin ? admin.isLoading : orders.length > 0 && customer.isLoading, error: isAdmin ? admin.isError : orders.length > 0 && customer.isError, refresh, mark }}>{children}</Context.Provider>;
}

export function useNotifications(): Center {
  const value = useContext(Context);
  if (!value) { throw new Error("NotificationProvider missing"); }
  return value;
}

export function NotificationDot() {
  const { unread } = useNotifications();
  return unread > 0 ? <span aria-label={`${unread} unread notifications`} className="absolute -end-1 -top-1 h-3 w-3 rounded-full bg-destructive ring-2 ring-background" data-testid="notification-dot" /> : null;
}