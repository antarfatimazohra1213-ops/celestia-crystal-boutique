import { createFileRoute } from "@tanstack/react-router";
import { AdminNotificationsPage } from "@/views/notifications";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/admin/notifications")({ head: () => pageHead("Admin notifications", "Private Celestia order alerts and website management activity."), component: AdminNotificationsPage });