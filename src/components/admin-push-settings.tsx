import { useEffect, useState } from "react";
import { z } from "zod";
import { BellRing, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api-client/transport";

export default function AdminPushSettings() {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    setSupported(window.isSecureContext && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window);
    void navigator.serviceWorker?.getRegistration("/").then(async (reg) => {
      const subscription = await reg?.pushManager.getSubscription();
      if (subscription) {
        const status = await apiRequest("/api/admin/push-notifications/subscription-status", z.object({ subscribed: z.boolean() }), { method: "POST", body: JSON.stringify({ endpoint: subscription.endpoint }) });
        setEnabled(status.subscribed);
      }
    }).catch(() => {});
  }, []);
  async function toggle() {
    setBusy(true); setMessage("");
    try {
      if (!enabled && await Notification.requestPermission() !== "granted") { throw new Error("Notification permission was not granted. Check your browser settings."); }
      const reg = await navigator.serviceWorker.register("/service-worker.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      let subscription = await reg.pushManager.getSubscription();
      if (enabled) {
        if (subscription) { await apiRequest("/api/admin/push-notifications/subscriptions", z.object({ subscribed: z.boolean() }), { method: "DELETE", body: JSON.stringify({ endpoint: subscription.endpoint }) }); await subscription.unsubscribe(); }
        setEnabled(false);
      } else {
        const settings = await apiRequest("/api/admin/push-notifications", z.object({ publicKey: z.string(), subscriptionCount: z.number() }));
        const key = Uint8Array.from(atob(settings.publicKey.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - settings.publicKey.length % 4) % 4)), (c) => c.charCodeAt(0));
        subscription ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
        await apiRequest("/api/admin/push-notifications/subscriptions", z.object({ subscribed: z.boolean() }), { method: "POST", body: JSON.stringify({ ...subscription.toJSON(), userAgent: navigator.userAgent }) });
        setEnabled(true); setMessage("Notifications enabled on this device.");
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not connect notifications."); }
    finally { setBusy(false); }
  }
  async function test() {
    setBusy(true);
    try { await apiRequest("/api/admin/push-notifications/test", z.object({ pushServiceAccepted: z.number() }), { method: "POST" }); setMessage("Test notification sent to your connected device."); }
    catch { setMessage("Delivery failed. Reconnect notifications and try again."); }
    finally { setBusy(false); }
  }
  return <section className="my-6 border-y border-border py-5">
    <h2 className="text-xl">Device notifications</h2>
    <div className="mt-3 flex flex-wrap gap-2">
      <Button variant="store" disabled={!supported || busy} onClick={() => void toggle()}>{enabled ? <BellOff /> : <BellRing />}{enabled ? "Disconnect this device" : "Enable notifications"}</Button>
      {enabled && <Button variant="secondary" disabled={busy} onClick={() => void test()}>Send test</Button>}
    </div>
    {!supported && <p className="mt-2 text-sm text-muted-foreground">Push is unavailable in this browser. On iPhone or iPad, open the site from a Home Screen app.</p>}
    {message && <p role="status" className="mt-2 text-sm break-words">{message}</p>}
  </section>;
}