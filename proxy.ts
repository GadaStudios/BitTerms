import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * Only the bare root needs the proxy: it detects the visitor's locale and
 * redirects to `/{locale}`. Localized pages (`/en`, `/es`, `/fr`) are fully
 * static and never invoke a function.
 */
export default createMiddleware(routing);

export const config = {
  matcher: ["/"],
};
