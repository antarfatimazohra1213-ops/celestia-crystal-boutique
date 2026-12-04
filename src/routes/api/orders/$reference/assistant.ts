import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";

const bodySchema = z.object({ question: z.string().trim().min(1).max(800) });

export const Route = createFileRoute("/api/orders/$reference/assistant")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const s = await import("@/lib/store.server");
        if (!s.sameOrigin(request)) {
          return s.errorResponse("forbidden", 403);
        }
        const { GetCustomerOrderStatusHeader, GetCustomerOrderStatusParams } =
          await import("@/lib/api-zod/generated/api");
        const path = GetCustomerOrderStatusParams.safeParse({ reference: params.reference });
        const header = GetCustomerOrderStatusHeader.safeParse({
          "X-Order-Access-Token": request.headers.get("X-Order-Access-Token") ?? "",
        });
        const body = bodySchema.safeParse(await s.readJson(request));
        if (!path.success || !header.success) {
          return s.errorResponse("order_not_found", 404);
        }
        if (!body.success) {
          return s.errorResponse("invalid_question", 400);
        }
        try {
          const order = await s.findOrderByToken(
            path.data.reference,
            header.data["X-Order-Access-Token"],
          );
          if (order === null) {
            return s.errorResponse("order_not_found", 404);
          }
          const assistant = await import("@/lib/order-assistant.server");
          return await assistant.createOrderAssistantResponse(order, body.data.question);
        } catch {
          return s.errorResponse("assistant_unavailable", 503);
        }
      },
    },
  },
});
