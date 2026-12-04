import { useEffect, useState } from "react";
import { BellOff, BellRing } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api-client/transport";
import { isTrustedPushEndpoint } from "@/lib/notification-rules";

const settingsSchema = z.object({ publicKey: z.string() });
const statusSchema = z.object({ subscribed: z.boolean() });

function applicationKey(value: string): Uint8Array<ArrayBuffer> {
  const base64 =
    value.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - (value.length % 4)) % 4);
  return new Uint8Array(Uint8Array.from(atob(base64), (character) => character.charCodeAt(0)));
}

export function CustomerPushSettings({ reference, token }: { reference: string; token: string }) {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const path = `/api/orders/${encodeURIComponent(reference)}/push-notifications`;

  useEffect(() => {
    const available =
      window.isSecureContext &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;
    setSupported(available);
    if (!available) {
      return;
    }
    void navigator.serviceWorker
      .register("/service-worker.js", { scope: "/" })
      .then(async (registration) => {
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
          const status = await apiRequest(path, statusSchema, {
            method: "PUT",
            headers: { "X-Order-Access-Token": token },
            body: JSON.stringify({ endpoint: subscription.endpoint }),
          });
          setEnabled(status.subscribed);
        }
      })
      .catch(() => {});
  }, [path, token]);

  const toggle = async () => {
    setBusy(true);
    setMessage("");
    try {
      const registration = await navigator.serviceWorker.register("/service-worker.js", {
        scope: "/",
      });
      const subscription = await registration.pushManager.getSubscription();
      if (enabled) {
        if (subscription) {
          await apiRequest(path, statusSchema, {
            method: "DELETE",
            headers: { "X-Order-Access-Token": token },
            body: JSON.stringify({ endpoint: subscription.endpoint }),
          });
        }
        setEnabled(false);
        setMessage(
          "Status notifications are off on this device. · تم إيقاف إشعارات الحالة على هذا الجهاز.",
        );
        return;
      }
      if ((await Notification.requestPermission()) !== "granted") {
        throw new Error(
          "Allow notifications in your browser settings, then try again. · اسمح بالإشعارات من إعدادات المتصفح ثم أعد المحاولة.",
        );
      }
      const settings = await apiRequest(path, settingsSchema, {
        headers: { "X-Order-Access-Token": token },
      });
      const current =
        subscription ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: applicationKey(settings.publicKey),
        }));
      if (!isTrustedPushEndpoint(current.endpoint)) {
        throw new Error("This browser push service is not supported.");
      }
      await apiRequest(path, statusSchema, {
        method: "POST",
        headers: { "X-Order-Access-Token": token },
        body: JSON.stringify({ ...current.toJSON(), userAgent: navigator.userAgent }),
      });
      setEnabled(true);
      setMessage("Status notifications are on for this order. · إشعارات حالة هذا الطلب مفعّلة.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Notifications could not be updated. · تعذّر تحديث الإشعارات.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-6 border-t border-border pt-6 text-start">
      <h2 className="text-lg font-bold text-[hsl(var(--wine))]">
        Order notifications · إشعارات الطلب
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        Get status updates on this device when supported, even when Celestia is closed.
      </p>
      <Button
        type="button"
        variant="store"
        onClick={() => void toggle()}
        disabled={!supported || busy}
        className="mt-3 min-h-11 rounded-full px-5"
        data-testid="button-customer-push"
      >
        {enabled ? <BellOff /> : <BellRing />}
        {enabled ? "Disable on this device" : "Enable order notifications"}
      </Button>
      {!supported && (
        <p className="mt-2 text-xs text-muted-foreground">
          Push is unavailable here. Use an HTTPS supported browser; on iPhone, open the installed
          Home Screen app.
        </p>
      )}
      {message && (
        <p role="status" className="mt-2 break-words text-xs">
          {message}
        </p>
      )}
    </section>
  );
}
