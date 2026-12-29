import { describe, expect, test } from "bun:test";
import { isVideo, slackToPlainText } from "./scrapbook";

describe("slackToPlainText", () => {
  test("unwraps links, drops mentions and emoji", () => {
    expect(slackToPlainText("hi <@U123> see <https://a.dev|my site> :happi: &amp; <https://b.dev>")).toBe(
      "hi see my site & https://b.dev",
    );
  });
});

describe("isVideo", () => {
  test("detects by extension", () => {
    expect(isVideo("https://x/y.MP4")).toBe(true);
    expect(isVideo("https://x/y.png?z=1")).toBe(false);
  });
});
