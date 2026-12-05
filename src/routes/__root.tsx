import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { ErrorBoundary, type ErrorFallbackProps } from "@/components/error-boundary";
import { Layout } from "@/components/shop/layout";
import { CartProvider } from "@/lib/cart";
import { CatalogProvider, publicCatalogQuery } from "@/lib/catalog-live";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { AdminSessionGuard, AuthProvider } from "@/lib/auth";
import { useLocation } from "@/lib/router-compat";
import NotFound from "@/views/not-found";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { NotificationProvider } from "@/lib/notification-center";
import { PwaSupport } from "@/components/pwa-support";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

function NotFoundComponent(): ReactNode {
  return <NotFound />;
}

function PendingComponent(): ReactNode {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground" role="status" aria-label="Loading CELESTIA">
      <span className="text-xl font-semibold">CELESTIA</span>
      <LoaderCircle className="size-6 animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect((): void  => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={(): void  => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </Button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicCatalogQuery),
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#fbf3ee" },
      { name: "application-name", content: "Celestia" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { title: "Celestia Store — Gaming top-ups in Algeria" },
      { name: "description", content: "Celestia Store is an independent Algerian store for game top-up requests." },
      { property: "og:site_name", content: "Celestia Store" },
      { property: "og:title", content: "Celestia Store" },
      { property: "og:description", content: "Shop mobile game top-ups in Algeria with Celestia Store." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png", sizes: "180x180" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400;1,9..144,500&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&family=Reem+Kufi:wght@500;600;700&family=Tajawal:wght@400;500;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  pendingComponent: PendingComponent,
  pendingMs: 200,
  pendingMinMs: 200,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function LocalizedFallback({ resetError }: ErrorFallbackProps): ReactNode {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center" role="alert">
      <h1 className="text-3xl">{t.error.title}</h1>
      <p className="mt-2 text-muted-foreground">{t.error.body}</p>
      <button type="button" onClick={resetError} className="btn-rose mt-6 rounded-full px-6 py-3 font-bold" data-testid="button-error-retry">{t.error.retry}</button>
    </div>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }): ReactNode {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location} FallbackComponent={LocalizedFallback}>{children}</ErrorBoundary>;
}

function RootComponent(): ReactNode {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <TooltipProvider>
          <CatalogProvider>
          <CartProvider>
            <AuthProvider>
              <PwaSupport />
              <AdminSessionGuard />
              <NotificationProvider>
              <Layout>
                <RoutedErrorBoundary>
                  {/* Required: nested routes render here. */}
                  <Outlet />
                </RoutedErrorBoundary>
              </Layout>
              </NotificationProvider>
            </AuthProvider>
          </CartProvider>
          </CatalogProvider>
          <Toaster />
        </TooltipProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
