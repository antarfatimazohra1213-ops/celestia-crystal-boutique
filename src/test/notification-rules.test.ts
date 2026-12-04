import { describe, it, expect } from "vitest";
import { isTrustedPushEndpoint, notificationStatus } from "@/lib/notification-rules";

describe("notification privacy and status rules", () => {
  it("notifies customers for Accepted", () => { expect(notificationStatus("accepted")).toBe(true); });
  it("notifies customers for Rejected", () => { expect(notificationStatus("rejected")).toBe(true); });
  it("does not notify for unrelated statuses", () => { expect(notificationStatus("pending")).toBe(false); expect(notificationStatus("completed")).toBe(false); });
  it("only sends push credentials to real browser push services", () => {
    expect(isTrustedPushEndpoint("https://fcm.googleapis.com/fcm/send/test")).toBe(true);
    expect(isTrustedPushEndpoint("https://web.push.apple.com/test")).toBe(true);
    expect(isTrustedPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/test")).toBe(true);
    expect(isTrustedPushEndpoint("https://fcm.googleapis.com.attacker.example/test")).toBe(false);
    expect(isTrustedPushEndpoint("http://localhost/private")).toBe(false);
    expect(isTrustedPushEndpoint("https://attacker.example/private")).toBe(false);
  });
});