<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture

- Store bilingual FAQ overrides in the existing site-content rows and resolve them in the shared FAQ list; this keeps homepage and FAQ-page edits synchronized without a second content system.

- Retry interrupted public catalog reads with a bounded transport-only policy and show a root loading state; never replace live prices with fallback data or retry state-changing operations.

- Keep TanStack Start route modules in `src/routes/` as thin wrappers around the storefront and admin views in `src/views/`; this preserves the imported application's established separation between routing and presentation.
- Keep privileged store operations in `src/lib/*.server.ts` and the existing TanStack server routes, and preserve generated Lovable Cloud integrations; this maintains the imported server's security boundaries and Worker compatibility.
- Reuse existing notification tables with private, data-free broadcast doorbells; customer order topics are secret tracking-token hash capabilities, while admin topics require the authenticated admin role, so live updates never expose order data.
- Emit the same data-free private signals after app actions as well as from database triggers; clients debounce them together to avoid relying on replication startup latency.
- Generate encrypted Web Push requests with the existing library and deliver them using fetch to approved browser push hosts; this preserves Worker compatibility and prevents subscription-based SSRF.
- Keep installability in the web manifest, branded icons, and the dedicated messaging service worker; do not add app-shell caching unless offline behavior is explicitly requested.
- Keep the order assistant behind the existing private tracking-token check, ground it only in that verified order and stated store policies, and stream the default Lovable AI Gateway model without storing customer questions.

- Localize admin presentation through the existing i18n context and scope reading direction to admin containers; preserve stored bilingual content and technical identifiers so language switching never rewrites catalog or customer data.
