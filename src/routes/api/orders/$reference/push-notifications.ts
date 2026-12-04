import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";

const endpointSchema = z.object({ endpoint: z.url() });
const subscriptionSchema = endpointSchema.extend({
  keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
  expirationTime: z.number().nullable().optional(),
  userAgent: z.string().max(512).optional(),
});

export const Route = createFileRoute("/api/orders/$reference/push-notifications")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const { findRequestedCustomerOrder } = await import("@/lib/customer-order-access.server");
        const order = await findRequestedCustomerOrder(request, params.reference);
        if (order === null) {
          return s.errorResponse("order_not_found", 404);
        }
        try {
          return s.json(await s.getCustomerPushSettings());
        } catch {
          return s.errorResponse("push_configuration_unavailable", 503);
        }
      },
      PUT: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const body = endpointSchema.safeParse(await s.readJson(request));
        if (!body.success) {
          return s.errorResponse("invalid_push_endpoint", 400);
        }
        const { findRequestedCustomerOrder } = await import("@/lib/customer-order-access.server");
        const order = await findRequestedCustomerOrder(request, params.reference);
        if (order === null) {
          return s.errorResponse("order_not_found", 404);
        }
        return s.json({
          subscribed: await s.hasCustomerPushSubscription(order.id, body.data.endpoint),
        });
      },
      POST: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const body = subscriptionSchema.safeParse(await s.readJson(request));
        if (!body.success) {
          return s.errorResponse("invalid_push_subscription", 400);
        }
        const { findRequestedCustomerOrder } = await import("@/lib/customer-order-access.server");
        const order = await findRequestedCustomerOrder(request, params.reference);
        if (order === null) {
          return s.errorResponse("order_not_found", 404);
        }
        try {
          await s.saveCustomerPushSubscription(
            order.id,
            {
              endpoint: body.data.endpoint,
              keys: body.data.keys,
              expirationTime: body.data.expirationTime ?? null,
            },
            body.data.userAgent ?? request.headers.get("user-agent"),
          );
          return s.json({ subscribed: true });
        } catch {
          return s.errorResponse("push_subscription_unavailable", 503);
        }
      },
      DELETE: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const body = endpointSchema.safeParse(await s.readJson(request));
        if (!body.success) {
          return s.errorResponse("invalid_push_endpoint", 400);
        }
        const { findRequestedCustomerOrder } = await import("@/lib/customer-order-access.server");
        const order = await findRequestedCustomerOrder(request, params.reference);
        if (order === null) {
          return s.errorResponse("order_not_found", 404);
        }
        await s.deleteCustomerPushSubscription(order.id, body.data.endpoint);
        return s.json({ subscribed: false });
      },
    },
  },
});
