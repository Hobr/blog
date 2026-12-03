import { createHash } from "node:crypto";
import type { Locale } from "../i18n/config.ts";

export type ProfileNow = {
  label: string;
  items: readonly string[];
};

export type ProfileData = {
  name: string;
  email: string;
  role: string;
  bio: string;
  now: ProfileNow;
};

const avatarEmail = "mail@hobr.site";
const gravatarHash = createHash("sha256")
  .update(avatarEmail.trim().toLowerCase())
  .digest("hex");
export const avatarUrl = `https://gravatar.com/avatar/${gravatarHash}?s=320&d=404&r=g`;
export const profileName = "Hobr";
export const siteDescription = profileName + "'s Blog";

const profiles: Record<Locale, ProfileData> = {
  "zh-CN": {
    name: profileName,
    email: avatarEmail,
    role: "计算机民科 / 二次元",
    bio: [
      "计算机狂热爱好者, 开源实践者, 追求有品位的技术。",
      "一个贰刺猿, 萌二纸片痴, 偶像厨, 主推: 京都动画 / Key社 / 邦多利。",
      "目前关注: 人工智能 / AI Agent / RISC-V。",
    ].join("\n"),
    now: {
      label: "now.log",
      items: [
        "Focus: AI Agent / RISC-V",
        "Oshi: Kyoto Animation / Key / BanG Dream",
      ],
    },
  },

  en: {
    name: profileName,
    email: avatarEmail,
    role: "Computer Science Crank / Otaku",
    bio: [
      "A total computer geek. Open-Source practitioner. Seeking for tasteful technology.",
      "An ACGN Otaku nerd, and also a radical idol otaku. Mainly favor in: Kyoto Animation / Key / BanG Dream.",
      "Currently following: AI / AI Agent / RISC-V.",
    ].join("\n"),
    now: {
      label: "now.log",
      items: [
        "Focus: AI Agent / RISC-V",
        "Oshi: Kyoto Animation / Key / BanG Dream",
      ],
    },
  },
};

export function getProfile(locale: Locale): ProfileData {
  return profiles[locale];
}
