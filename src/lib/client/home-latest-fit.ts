export const DEFAULT_HOME_LATEST_COUNT = 5;
export const HOME_FIT_DESKTOP_MIN_WIDTH = 901;
export const HOME_FIT_SAFETY_PX = 2;
export const MAX_ROW_STRETCH_PER_ITEM_PX = 24;

export interface HomeLatestFitInput {
  viewportWidth: number;
  availableListHeight: number;
  itemHeights: readonly number[];
  defaultCount?: number;
  desktopMinWidth?: number;
}

export interface HomeLatestFitResult {
  mode: "viewport" | "flow";
  visibleCount: number;
  stretchRows: boolean;
}

/**
 * Compute how many latest posts fit cleanly inside the remaining desktop viewport
 * without introducing a page scrollbar, falling back to normal flow on mobile or
 * ultra-short viewports.
 */
export function computeHomeLatestFit({
  viewportWidth,
  availableListHeight,
  itemHeights,
  defaultCount = DEFAULT_HOME_LATEST_COUNT,
  desktopMinWidth = HOME_FIT_DESKTOP_MIN_WIDTH,
}: HomeLatestFitInput): HomeLatestFitResult {
  if (itemHeights.length === 0) {
    return {
      mode: viewportWidth >= desktopMinWidth ? "viewport" : "flow",
      visibleCount: 0,
      stretchRows: false,
    };
  }

  const fallbackCount = Math.min(defaultCount, itemHeights.length);
  if (viewportWidth < desktopMinWidth) {
    return {
      mode: "flow",
      visibleCount: fallbackCount,
      stretchRows: false,
    };
  }

  const budget = Math.floor(availableListHeight);
  let fitCount = 0;
  let usedHeight = 0;

  for (const rawHeight of itemHeights) {
    if (rawHeight <= 0) {
      continue;
    }

    const itemHeight = Math.ceil(rawHeight);
    if (usedHeight + itemHeight > budget) {
      break;
    }

    usedHeight += itemHeight;
    fitCount += 1;
  }

  if (fitCount < 1) {
    return {
      mode: "flow",
      visibleCount: fallbackCount,
      stretchRows: false,
    };
  }

  const leftover = Math.max(0, budget - usedHeight);
  const stretchRows =
    fitCount < itemHeights.length ||
    leftover <= fitCount * MAX_ROW_STRETCH_PER_ITEM_PX;

  return {
    mode: "viewport",
    visibleCount: fitCount,
    stretchRows,
  };
}

function parseCssPx(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Measure the home page's latest-posts list and adapt visible item count and
 * prompt command to fill the remaining viewport height without vertical overflow.
 */
export function initHomeLatestFit(): () => void {
  const main = document.querySelector<HTMLElement>("[data-home-page]");
  const panel = main?.querySelector<HTMLElement>("[data-latest-panel]");
  const list = panel?.querySelector<HTMLOListElement>(".post-list");
  const heading = panel?.querySelector<HTMLElement>(".section-heading");
  const hero = main?.querySelector<HTMLElement>(".home-hero");
  const siteShell = document.querySelector<HTMLElement>(".site-shell");
  const header = document.querySelector<HTMLElement>(".site-header");
  const footer = document.querySelector<HTMLElement>(".site-footer");

  if (
    !main ||
    !panel ||
    !list ||
    !heading ||
    !hero ||
    !siteShell ||
    !header ||
    !footer
  ) {
    return () => {};
  }

  const commandEl = panel.querySelector<HTMLElement>("[data-latest-command]");
  const defaultCount =
    Number(panel.dataset.defaultCount) || DEFAULT_HOME_LATEST_COUNT;

  const runFit = () => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = Math.min(
      window.innerHeight,
      document.documentElement.clientHeight,
    );

    const shellStyle = getComputedStyle(siteShell);
    const mainStyle = getComputedStyle(main);
    const panelStyle = getComputedStyle(panel);

    const siteShellVerticalPadding =
      parseCssPx(shellStyle.paddingTop) + parseCssPx(shellStyle.paddingBottom);
    const mainVerticalPadding =
      parseCssPx(mainStyle.paddingTop) + parseCssPx(mainStyle.paddingBottom);
    const mainRowGap = parseCssPx(mainStyle.rowGap);
    const panelVerticalBorder =
      parseCssPx(panelStyle.borderTopWidth) +
      parseCssPx(panelStyle.borderBottomWidth);

    const headerHeight = header.getBoundingClientRect().height;
    const footerHeight = footer.getBoundingClientRect().height;
    const heroHeight = hero.getBoundingClientRect().height;
    const headingHeight = heading.getBoundingClientRect().height;

    const availableListHeight =
      viewportHeight -
      headerHeight -
      footerHeight -
      siteShellVerticalPadding -
      mainVerticalPadding -
      mainRowGap -
      heroHeight -
      panelVerticalBorder -
      headingHeight -
      HOME_FIT_SAFETY_PX;

    const items = Array.from(list.children).filter(
      (child): child is HTMLLIElement => child instanceof HTMLLIElement,
    );

    panel.dataset.measuring = "true";
    for (const item of items) {
      item.hidden = false;
    }

    const itemHeights = items.map(
      (item) => item.getBoundingClientRect().height,
    );

    const result = computeHomeLatestFit({
      viewportWidth,
      availableListHeight,
      itemHeights,
      defaultCount,
    });

    items.forEach((item, index) => {
      item.hidden = index >= result.visibleCount;
    });

    main.dataset.homeFit = result.mode;
    panel.dataset.homeStretch = result.stretchRows ? "true" : "false";

    if (commandEl && commandEl.dataset.template) {
      commandEl.textContent = commandEl.dataset.template.replace(
        "{count}",
        String(result.visibleCount),
      );
    }

    delete panel.dataset.measuring;
  };

  let disposed = false;
  let rafId = 0;

  const scheduleFit = () => {
    if (disposed || rafId !== 0) {
      return;
    }
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      if (!disposed) {
        runFit();
      }
    });
  };

  runFit();

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(scheduleFit)
      : undefined;

  resizeObserver?.observe(siteShell);
  resizeObserver?.observe(hero);
  resizeObserver?.observe(header);
  resizeObserver?.observe(footer);

  window.addEventListener("resize", scheduleFit, { passive: true });
  document.fonts?.ready.then(() => {
    if (!disposed) {
      scheduleFit();
    }
  });

  return () => {
    disposed = true;
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    resizeObserver?.disconnect();
    window.removeEventListener("resize", scheduleFit);
  };
}
