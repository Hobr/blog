import assert from "node:assert/strict";
import test from "node:test";

import {
  computeHomeLatestFit,
  DEFAULT_HOME_LATEST_COUNT,
} from "../src/lib/client/home-latest-fit.ts";

test("fits as many posts as fit in desktop viewport budget and enables row stretching", () => {
  const result = computeHomeLatestFit({
    viewportWidth: 1440,
    availableListHeight: 420,
    itemHeights: Array.from({ length: 24 }, () => 72),
  });

  // floor(420 / 72) = 5 items = 360px, 60px leftover across 5 rows (<= 5 * 24)
  assert.deepEqual(result, {
    mode: "viewport",
    visibleCount: 5,
    stretchRows: true,
  });

  const tallDesktop = computeHomeLatestFit({
    viewportWidth: 2560,
    availableListHeight: 740,
    itemHeights: Array.from({ length: 24 }, () => 72),
  });

  // floor(740 / 72) = 10 items = 720px, 20px leftover
  assert.deepEqual(tallDesktop, {
    mode: "viewport",
    visibleCount: 10,
    stretchRows: true,
  });
});

test("handles variable row heights accurately without overflowing budget", () => {
  const result = computeHomeLatestFit({
    viewportWidth: 1280,
    availableListHeight: 280,
    // Row 2 wraps onto 2 lines (104.4 -> ceil 105)
    itemHeights: [71.2, 104.4, 71.8, 72.1],
  });

  // 72 + 105 = 177 <= 280; 177 + 72 = 249 <= 280; 249 + 73 = 322 > 280
  assert.deepEqual(result, {
    mode: "viewport",
    visibleCount: 3,
    stretchRows: true,
  });
});

test("falls back to flow mode with default count on narrow mobile viewports", () => {
  const result = computeHomeLatestFit({
    viewportWidth: 900,
    availableListHeight: 500,
    itemHeights: Array.from({ length: 12 }, () => 72),
  });

  assert.deepEqual(result, {
    mode: "flow",
    visibleCount: DEFAULT_HOME_LATEST_COUNT,
    stretchRows: false,
  });
});

test("falls back to flow mode with default count when desktop viewport is too short for one post", () => {
  const result = computeHomeLatestFit({
    viewportWidth: 1200,
    availableListHeight: 40,
    itemHeights: Array.from({ length: 12 }, () => 72),
  });

  assert.deepEqual(result, {
    mode: "flow",
    visibleCount: DEFAULT_HOME_LATEST_COUNT,
    stretchRows: false,
  });
});

test("disables row stretching when all posts fit with large extra whitespace", () => {
  const result = computeHomeLatestFit({
    viewportWidth: 1920,
    availableListHeight: 600,
    itemHeights: [72, 72, 72],
  });

  // 3 * 72 = 216; leftover = 384 > 3 * 24
  assert.deepEqual(result, {
    mode: "viewport",
    visibleCount: 3,
    stretchRows: false,
  });
});

test("handles empty post lists cleanly", () => {
  assert.deepEqual(
    computeHomeLatestFit({
      viewportWidth: 1440,
      availableListHeight: 500,
      itemHeights: [],
    }),
    {
      mode: "viewport",
      visibleCount: 0,
      stretchRows: false,
    },
  );

  assert.deepEqual(
    computeHomeLatestFit({
      viewportWidth: 390,
      availableListHeight: 500,
      itemHeights: [],
    }),
    {
      mode: "flow",
      visibleCount: 0,
      stretchRows: false,
    },
  );
});
