import { describe, expect, test } from "bun:test";
import { isVideo, rewriteOldDomain, slackToPlainText, slackToSegments } from "./scrapbook";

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

describe("rewriteOldDomain", () => {
  test("moves known hosts to aaryan.cc", () => {
    expect(rewriteOldDomain("https://blog.aaryanporwal.com")).toBe("https://blog.aaryan.cc");
    expect(rewriteOldDomain("http://gmaps.aaryanporwal.com")).toBe("https://gmaps.aaryan.cc");
    expect(rewriteOldDomain("https://aaryanporwal.com/blog/x")).toBe("https://aaryan.cc/blog/x");
  });
  test("leaves other hosts alone and drops dead ones", () => {
    expect(rewriteOldDomain("https://github.com/a")).toBe("https://github.com/a");
    expect(rewriteOldDomain("https://cats.aaryanporwal.com")).toBeNull();
  });
});

describe("slackToSegments", () => {
  test("links, relabels and drops dead links", () => {
    expect(
      slackToSegments("Check <http://gmaps.aaryanporwal.com|gmaps.aaryanporwal.com> and <https://cats.aaryanporwal.com> :tada:"),
    ).toEqual([
      { text: "Check " },
      { text: "gmaps.aaryan.cc", href: "https://gmaps.aaryan.cc" },
      { text: " and " },
      { text: "https://cats.aaryanporwal.com" },
    ]);
  });
});
