export const SCRAPBOOK_USERNAME = "aaryan";
export const SCRAPBOOK_PROFILE_URL = `https://scrapbook.hackclub.com/${SCRAPBOOK_USERNAME}`;
const API_URL = `https://scrapbook.hackclub.com/api/users/${SCRAPBOOK_USERNAME}`;

export type TextSegment = { text: string; href?: string };

export type ScrapbookPost = {
  id: string;
  postedAt: string;
  text: string;
  segments: TextSegment[];
  attachments: string[];
  slackUrl?: string;
};

type ApiResponse = {
  posts?: Array<Partial<ScrapbookPost>>;
};

// aaryanporwal.com lapsed in Dec 2026; every subdomain listed here moved to aaryan.cc.
// Hosts missing from this set have no working aaryan.cc equivalent and render as plain text.
const OLD_DOMAIN = /(^|\.)aaryanporwal\.com$/i;
const MOVED_SUBDOMAINS = new Set([
  "", "www", "blog", "blogs", "2048", "gmaps", "imp", "bank", "dsa", "fractals",
  "movies", "brief", "trips", "paste", "threadline",
]);

/**
 * Maps an aaryanporwal.com URL to aaryan.cc. Returns the URL unchanged for other
 * hosts, and null when it points at the old domain but has no live equivalent.
 */
export function rewriteOldDomain(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return raw;
  }
  if (!OLD_DOMAIN.test(url.hostname)) return raw;
  const sub = url.hostname.toLowerCase().replace(/\.?aaryanporwal\.com$/, "");
  if (!MOVED_SUBDOMAINS.has(sub)) return null;
  url.hostname = sub ? `${sub}.aaryan.cc` : "aaryan.cc";
  url.protocol = "https:";
  const out = url.toString();
  return raw.endsWith("/") || url.pathname !== "/" || url.search ? out : out.replace(/\/$/, "");
}

function relabel(label: string, original: string, rewritten: string): string {
  // Labels that spell out the old URL follow it to the new domain.
  return /aaryanporwal\.com/i.test(label) && rewritten !== original
    ? label.replace(/aaryanporwal\.com/gi, "aaryan.cc").replace(/^http:/, "https:")
    : label;
}

/**
 * Splits Slack mrkdwn into text and link segments, rewriting old-domain links
 * to aaryan.cc. Links with no live equivalent become plain text.
 */
export function slackToSegments(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const pattern = /<(https?:[^>|]+)(?:\|([^>]+))?>/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const [whole, href, label] = match;
    if (match.index > last) segments.push({ text: cleanText(text.slice(last, match.index)) });
    const rewritten = rewriteOldDomain(href);
    const shown = label ?? href;
    segments.push(
      rewritten
        ? { text: relabel(shown, href, rewritten), href: rewritten }
        : { text: shown },
    );
    last = match.index + whole.length;
  }
  if (last < text.length) segments.push({ text: cleanText(text.slice(last)) });
  const merged = segments.filter((s) => s.href || s.text);
  if (merged[0] && !merged[0].href) merged[0].text = merged[0].text.trimStart();
  const end = merged.at(-1);
  if (end && !end.href) end.text = end.text.trimEnd();
  return merged.filter((s) => s.href || s.text);
}

function cleanText(text: string): string {
  return text
    .replace(/<@[^>]+>/g, "")
    .replace(/<![^>]+>/g, "")
    .replace(/:[a-z0-9_+'-]+:/gi, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ");
}

const VIDEO_EXTENSIONS = new Set(["mp4", "mov", "webm", "m4v"]);

export function isVideo(url: string): boolean {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase() ?? "";
  return VIDEO_EXTENSIONS.has(ext);
}

/**
 * Turns Slack mrkdwn into plain text: `<url|label>` -> label, `<url>` -> url,
 * `<@U123>` mentions and `:emoji:` shortcodes are dropped.
 */
export function slackToPlainText(text: string): string {
  return text
    .replace(/<([^>|]+)\|([^>]+)>/g, "$2")
    .replace(/<@[^>]+>/g, "")
    .replace(/<(https?:[^>]+)>/g, "$1")
    .replace(/:[a-z0-9_+'-]+:/gi, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Fetches posts at build time. Returns [] if Scrapbook is unreachable so the build never fails. */
export async function fetchScrapbookPosts(): Promise<ScrapbookPost[]> {
  try {
    const res = await fetch(API_URL, { headers: { accept: "application/json" } });
    if (!res.ok) return [];
    const data = (await res.json()) as ApiResponse;
    return (data.posts ?? [])
      .filter((p): p is ScrapbookPost => typeof p.id === "string" && typeof p.postedAt === "string")
      .map((p) => ({
        id: p.id,
        postedAt: p.postedAt,
        text: slackToPlainText(p.text ?? ""),
        segments: slackToSegments(p.text ?? ""),
        attachments: Array.isArray(p.attachments) ? p.attachments : [],
        slackUrl: p.slackUrl,
      }))
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  } catch {
    return [];
  }
}
