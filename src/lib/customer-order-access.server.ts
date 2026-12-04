import {
  GetCustomerOrderStatusHeader,
  GetCustomerOrderStatusParams,
} from "@/lib/api-zod/generated/api";
import { findOrderByToken } from "@/lib/store.server";

export async function findRequestedCustomerOrder(request: Request, reference: string) {
  const path = GetCustomerOrderStatusParams.safeParse({ reference });
  const header = GetCustomerOrderStatusHeader.safeParse({
    "X-Order-Access-Token": request.headers.get("X-Order-Access-Token") ?? "",
  });
  if (!path.success || !header.success) {
    return null;
  }
  return findOrderByToken(path.data.reference, header.data["X-Order-Access-Token"]);
}
