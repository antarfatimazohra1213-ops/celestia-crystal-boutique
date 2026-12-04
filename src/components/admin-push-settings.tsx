import { useEffect, useState } from "react";
import { z } from "zod";
import { BellRing, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/api-client/transport";

export default function AdminPushSettings() {
  const { tr } = useI18n();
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
      if (!enabled && await Notification.requestPermission() !== "granted") { throw new Error(tr("Notification permission was not granted. Check your browser settings.", "لم يتم منح إذن الإشعارات. تحقق من إعدادات المتصفح.")); }
      const reg = await navigator.serviceWorker.register("/service-worker.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      let subscription = await reg.pushManager.getSubscription();
      if (enabled) {
        if (subscription) { await apiRequest("/api/admin/push-notifications/subscriptions", z.object({ subscribed: z.boolean() }), { method: "DELETE", body: JSON.stringify({ endpoint: subscription.endpoint }) }); }
        setEnabled(false);
      } else {
        const settings = await apiRequest("/api/admin/push-notifications", z.object({ publicKey: z.string(), subscriptionCount: z.number() }));
        const key = Uint8Array.from(atob(settings.publicKey.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - settings.publicKey.length % 4) % 4)), (c) => c.charCodeAt(0));
        subscription ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
        await apiRequest("/api/admin/push-notifications/subscriptions", z.object({ subscribed: z.boolean() }), { method: "POST", body: JSON.stringify({ ...subscription.toJSON(), userAgent: navigator.userAgent }) });
        setEnabled(true); setMessage(tr("Notifications enabled on this device.", "تم تفعيل الإشعارات على هذا الجهاز."));
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : tr("Could not connect notifications.", "تعذّر ربط الإشعارات.")); }
    finally { setBusy(false); }
  }
  async function test() {
    setBusy(true);
    try { await apiRequest("/api/admin/push-notifications/test", z.object({ pushServiceAccepted: z.number() }), { method: "POST" }); setMessage(tr("Test notification sent to your connected device.", "تم إرسال إشعار تجريبي إلى جهازك المتصل.")); }
    catch { setMessage(tr("Delivery failed. Reconnect notifications and try again.", "فشل الإرسال. أعد ربط الإشعارات وحاول مجددًا.")); }
    finally { setBusy(false); }
  }
  return <section className="my-6 border-y border-border py-5">
    <h2 className="text-xl">{tr("Device notifications", "إشعارات الجهاز")}</h2>
    <div className="mt-3 flex flex-wrap gap-2">
      <Button variant="store" disabled={!supported || busy} onClick={() => void toggle()}>{enabled ? <BellOff /> : <BellRing />}{enabled ? tr("Disconnect this device", "فصل هذا الجهاز") : tr("Enable notifications", "تفعيل الإشعارات")}</Button>
      {enabled && <Button variant="secondary" disabled={busy} onClick={() => void test()}>{tr("Send test", "إرسال تجربة")}</Button>}
    </div>
    {!supported && <p className="mt-2 text-sm text-muted-foreground">{tr("Push is unavailable in this browser. On iPhone or iPad, open the site from a Home Screen app.", "الإشعارات غير متاحة في هذا المتصفح. على iPhone أو iPad افتح الموقع من تطبيق الشاشة الرئيسية.")}</p>}
    {message && <p role="status" className="mt-2 text-sm break-words">{message}</p>}
  </section>;
}