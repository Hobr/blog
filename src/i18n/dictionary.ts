import type { Locale } from "./config.ts";
import { en } from "./locales/en.ts";
import { zhCN } from "./locales/zh-CN.ts";

type StringFormatter = typeof zhCN.blogIndex.openTag;

export type SiteDictionary = {
  brand: {
    name: string;
    switcherLabel: string;
    themeLabel: string;
    skipToContent: string;
    rssLabel: string;
  };
  nav: {
    home: string;
    blog: string;
    tags: string;
    archive: string;
    friends: string;
  };
  common: {
    noPosts: string;
    tagsLabel: string;
  };
  error: {
    metaTitle: string;
    command: string;
    title: string;
    message: string;
    homeAction: string;
  };
  serverError: {
    metaTitle: string;
    command: string;
    title: string;
    message: string;
  };
  home: {
    metaTitle: string;
    profileSubtitle: string;
    latestSubtitle: (count: number | string) => string;
    viewAll: string;
  };
  blogIndex: {
    metaTitle: string;
    listSubtitle: string;
    navSubtitle: string;
    openArchive: string;
    openTag: StringFormatter;
  };
  tagsPage: {
    metaTitle: string;
    title: string;
    panelSubtitle: string;
  };
  archive: {
    metaTitle: string;
    panelSubtitle: string;
  };
  friendsPage: {
    metaTitle: string;
    panelSubtitle: string;
    empty: string;
  };
  contact: {
    panelSubtitle: string;
    devTab: string;
    imTab: string;
    socialTab: string;
    imSubtitle: string;
    developmentSubtitle: string;
    socialSubtitle: string;
  };
  tagPage: {
    metaTitle: StringFormatter;
    panelSubtitle: StringFormatter;
    empty: string;
  };
  articlePage: {
    metaTitle: StringFormatter;
    tableOfContents: string;
    comments: string;
    previous: string;
    next: string;
    startOfLog: string;
    latestEntry: string;
    copyCode: string;
    copiedCode: string;
    closePreview: string;
    imagePreview: string;
    tableRegion: string;
    readingTime: (minutes: number) => string;
  };
  commandPalette: {
    triggerLabel: string;
    title: string;
    placeholder: string;
    empty: string;
    close: string;
    hint: string;
    sections: {
      posts: string;
      tags: string;
      navigation: string;
      commands: string;
    };
  };
};

const dictionaries = {
  "zh-CN": zhCN,
  en,
} satisfies Record<Locale, SiteDictionary>;

export function getDictionary(locale: Locale): SiteDictionary {
  return dictionaries[locale];
}
