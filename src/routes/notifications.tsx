import { createFileRoute } from "@tanstack/react-router";
import Page from "@/views/notifications";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/notifications")({ head: () => pageHead("Order notifications", "Your private Celestia order updates and notification history."), component: Page });