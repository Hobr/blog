import assert from "node:assert/strict";
import test from "node:test";

import {
  defaultTheme,
  defaultThemeId,
  getThemeBootstrapScript,
  getThemeById,
  getThemeStyles,
  themes,
} from "../src/data/themes.ts";

function parseHexColor(hex: string): [number, number, number] {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  assert.ok(match, `Expected 6-digit hex color, got ${hex}`);
  const value = Number.parseInt(match[1], 16);
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

function linearizeChannel(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexColor(hex).map(linearizeChannel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test("all configured themes satisfy WCAG contrast baselines", () => {
  for (const theme of themes) {
    const { background, backgroundSubtle, textMain, textStrong, textSoft } =
      theme.palette;

    assert.ok(
      contrastRatio(textMain, background) >= 4.5,
      `${theme.id} textMain vs background < 4.5:1 (${contrastRatio(textMain, background).toFixed(2)})`,
    );
    assert.ok(
      contrastRatio(textMain, backgroundSubtle) >= 4.5,
      `${theme.id} textMain vs backgroundSubtle < 4.5:1 (${contrastRatio(textMain, backgroundSubtle).toFixed(2)})`,
    );
    assert.ok(
      contrastRatio(textStrong, background) >= 4.5,
      `${theme.id} textStrong vs background < 4.5:1 (${contrastRatio(textStrong, background).toFixed(2)})`,
    );
    assert.ok(
      contrastRatio(textStrong, backgroundSubtle) >= 4.5,
      `${theme.id} textStrong vs backgroundSubtle < 4.5:1 (${contrastRatio(textStrong, backgroundSubtle).toFixed(2)})`,
    );
    assert.ok(
      contrastRatio(textSoft, backgroundSubtle) >= 3.5,
      `${theme.id} textSoft vs backgroundSubtle < 3.5:1 (${contrastRatio(textSoft, backgroundSubtle).toFixed(2)})`,
    );
  }
});

test("defaultTheme matches defaultThemeId and bootstrap script syncs theme metadata", () => {
  assert.equal(defaultTheme.id, defaultThemeId);
  assert.equal(getThemeById(defaultThemeId).id, defaultThemeId);

  const script = getThemeBootstrapScript();
  assert.ok(script.includes("dataset.themeVariant"));
  assert.ok(script.includes('meta[name="theme-color"]'));
});

test("getThemeStyles can omit syntax rules when includeSyntax is false", () => {
  const baseOnly = getThemeStyles({ includeSyntax: false });
  assert.ok(baseOnly.includes(`data-theme="${defaultThemeId}"`));
  assert.equal(baseOnly.includes("--shiki-"), false);
});
