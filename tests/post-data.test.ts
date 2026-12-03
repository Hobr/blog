import assert from "node:assert/strict";
import test from "node:test";

import {
  assertUniqueSlugs,
  createAdjacentPostMap,
  estimateReadingMinutes,
  extractPostExcerpt,
  groupPostsByMonth,
  groupPostsByTag,
  normalizePostRecord,
  parsePostDate,
  sortPostsByDateDesc,
  type RawPostRecord,
} from "../src/lib/post-data.ts";

const rawPosts = [
  {
    id: "a",
    data: {
      title: "Older",
      slug: "older",
      date: "2025-12-30",
      tags: ["astro", "notes"],
    },
  },
  {
    id: "b",
    data: {
      title: "Newest",
      slug: "newest",
      date: "2026-04-06",
      tags: ["markdown"],
    },
  },
] satisfies RawPostRecord[];

function createRawPost(data: Partial<RawPostRecord["data"]>): RawPostRecord {
  return {
    id: "test-post",
    data: {
      ...rawPosts[0].data,
      ...data,
    },
  };
}

test("parsePostDate converts an ISO date into a UTC date", () => {
  const parsed = parsePostDate("2026-04-06");
  assert.equal(parsed.toISOString(), "2026-04-06T00:00:00.000Z");
});

test("parsePostDate rejects missing and impossible calendar dates", () => {
  const invalidDates = ["2026-02", "2026-13-01", "2026-02-29"];

  for (const input of invalidDates) {
    assert.throws(() => parsePostDate(input), /Invalid post date/);
  }
});

test("normalizePostRecord validates and decorates a post record", () => {
  const normalized = normalizePostRecord(rawPosts[0]);

  assert.equal(normalized.slug, "older");
  assert.equal(normalized.dateLabel, "2025-12-30");
});

test("normalizePostRecord trims fields and removes duplicate tags", () => {
  const normalized = normalizePostRecord(
    createRawPost({
      title: "  Title  ",
      slug: "  slug  ",
      tags: ["astro", " astro ", "notes"],
    }),
  );

  assert.equal(normalized.title, "Title");
  assert.equal(normalized.slug, "slug");
  assert.deepEqual(normalized.tags, ["astro", "notes"]);
});

test("normalizePostRecord rejects blank required fields", () => {
  assert.throws(
    () => normalizePostRecord(createRawPost({ title: "   " })),
    /Post title is required/,
  );
  assert.throws(
    () => normalizePostRecord(createRawPost({ slug: "   " })),
    /Post slug is required/,
  );
  assert.throws(
    () => normalizePostRecord(createRawPost({ tags: ["   "] })),
    /Post tags are required/,
  );
});

test("sortPostsByDateDesc orders newest first", () => {
  const sorted = sortPostsByDateDesc(rawPosts.map(normalizePostRecord));

  assert.deepEqual(
    sorted.map((post) => post.slug),
    ["newest", "older"],
  );
});

test("groupPostsByTag and groupPostsByMonth derive navigation views", () => {
  const sorted = sortPostsByDateDesc(rawPosts.map(normalizePostRecord));

  assert.deepEqual(
    groupPostsByTag(sorted)
      .get("astro")
      ?.map((post) => post.slug),
    ["older"],
  );
  assert.deepEqual(
    groupPostsByMonth(sorted).map(([month]) => month),
    ["2026-04", "2025-12"],
  );
});

test("createAdjacentPostMap wires previous and next slugs", () => {
  const sorted = sortPostsByDateDesc(rawPosts.map(normalizePostRecord));
  const adjacency = createAdjacentPostMap(sorted);

  assert.equal(adjacency.get("newest")?.next?.slug, "older");
  assert.equal(adjacency.get("newest")?.previous, undefined);
  assert.equal(adjacency.get("older")?.previous?.slug, "newest");
  assert.equal(adjacency.get("older")?.next, undefined);
});

test("grouping retains every post in a shared tag and month in input order", () => {
  const posts = [
    normalizePostRecord(createRawPost({ slug: "later", date: "2026-04-30" })),
    normalizePostRecord(createRawPost({ slug: "earlier", date: "2026-04-01" })),
  ];

  assert.deepEqual(groupPostsByTag(posts).get("astro"), posts);
  assert.deepEqual(groupPostsByMonth(posts), [["2026-04", posts]]);
});

test("empty collections produce empty navigation views", () => {
  assert.deepEqual(sortPostsByDateDesc([]), []);
  assert.equal(groupPostsByTag([]).size, 0);
  assert.deepEqual(groupPostsByMonth([]), []);
  assert.equal(createAdjacentPostMap([]).size, 0);
  assert.doesNotThrow(() => assertUniqueSlugs([]));
});

test("a single post has no adjacent posts", () => {
  const post = normalizePostRecord(rawPosts[0]);

  assert.deepEqual(createAdjacentPostMap([post]).get(post.slug), {
    previous: undefined,
    next: undefined,
  });
});

test("assertUniqueSlugs rejects duplicate slugs", () => {
  assert.throws(
    () =>
      assertUniqueSlugs([
        normalizePostRecord(rawPosts[0]),
        normalizePostRecord({
          id: "dup",
          data: {
            title: "Duplicate",
            slug: "older",
            date: "2026-04-01",
            tags: ["astro"],
          },
        }),
      ]),
    /Duplicate post slug: older/,
  );
});

test("estimateReadingMinutes calculates CJK and English reading time with 1-minute floor", () => {
  assert.equal(estimateReadingMinutes(""), 1);
  assert.equal(estimateReadingMinutes("Hello world"), 1);
  assert.equal(estimateReadingMinutes("字".repeat(600)), 2);
  assert.equal(estimateReadingMinutes("word ".repeat(400)), 2);
  assert.equal(
    estimateReadingMinutes(`${"字".repeat(300)} ${"word ".repeat(200)}`),
    2,
  );
});

test("extractPostExcerpt strips markdown syntax and truncates cleanly", () => {
  const md = [
    "# Post Title",
    "",
    "<!-- hidden comment -->",
    "This has [a link](https://example.com) and `inline code`.",
    "",
    "```ts",
    "const secret = 42;",
    "```",
    "",
    "![image](photo.png)",
    "$$x^2 + y^2 = z^2$$",
  ].join("\n");

  assert.equal(extractPostExcerpt(md), "This has a link and inline code.");
  assert.equal(extractPostExcerpt("a".repeat(160), 10), "aaaaaaaaa…");
});
