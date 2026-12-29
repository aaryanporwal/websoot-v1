export const SCRAPBOOK_USERNAME = "aaryan";
export const SCRAPBOOK_PROFILE_URL = `https://scrapbook.hackclub.com/${SCRAPBOOK_USERNAME}`;
const API_URL = `https://scrapbook.hackclub.com/api/users/${SCRAPBOOK_USERNAME}`;

export type ScrapbookPost = {
  id: string;
  postedAt: string;
  text: string;
  attachments: string[];
  slackUrl?: string;
};

type ApiResponse = {
  posts?: Array<Partial<ScrapbookPost>>;
};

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
        attachments: Array.isArray(p.attachments) ? p.attachments : [],
        slackUrl: p.slackUrl,
      }))
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  } catch {
    return [];
  }
}
