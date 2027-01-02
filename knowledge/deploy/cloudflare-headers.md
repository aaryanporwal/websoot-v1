---
type: Reference
title: Cloudflare Pages headers and cache pitfalls
description: public/_headers Cache-Control rules and stale-asset footguns.
tags: [deploy, cloudflare, cache]
resource: public/_headers
---

# Source

`public/_headers` → Astro `dist/` → Cloudflare Pages. Sets `Cache-Control` plus origin-isolation headers for WebMCP. HTML cache stays Pages default (`max-age=0`). `astro preview` does not apply these rules; verify on a real deploy. Project: `aaryanporwal-com`.

# Policies

| Path | Headers | Notes |
|------|---------|-------|
| `/*` | `Origin-Agent-Cluster: ?1`, `Permissions-Policy: tools=(self)` | WebMCP requires origin isolation; `?0` disables `document.modelContext` |
| `/_astro/*` | `Cache-Control` 1y + `immutable` | Fingerprinted; new content → new URL |
| `/fonts/*`, `/sounds/*`, `/works/*`, `/logos/*`, `/anya/*` | 1y + `immutable` | **Stable URLs** — see pitfall |
| favicons, `og-image.jpg`, `cat-treat.out.png` | 7d | Same URL can change |
| `/rss.xml` | 1h | Feed may lag; HTML does not |

# Pitfalls

1. **In-place replace under `immutable`:** Overwriting a font/sound/image at the same path leaves browsers on old bytes for up to `max-age` (no revalidate). Rename the file and update references, or drop `immutable` / shorten `max-age`.
2. **CF purge ≠ browser purge:** Edge purge does not evict clients that already cached an `immutable` response. Hard reload / clear site data, or ship a new URL.
3. **Dashboard conflict:** Cache/Transform Rules that also set `Cache-Control` can diverge from `_headers`. Check live: `curl -sI <url> \| grep -i cache-control`.
4. **Never long-cache HTML:** The `/*` rule is for origin isolation only. Do not add long `max-age`/`immutable` there.
5. **RSS lag:** New posts can take up to 1h to appear in feeds.
6. **`/work*` is not served by Pages:** A Worker route (`aaryan.cc/work*` → `aaryanporwal-work`) catches every path starting with `/work`, including `/works/*`, and returns an empty 404. It works on `www`, previews and localhost, so it only breaks on `aaryan.cc`. Do not reference public files under that prefix; logos live in `/logos/`.
