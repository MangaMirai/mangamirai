"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "jp";

type Dict = Record<string, { en: string; jp: string }>;

/**
 * Central translation dictionary. Japanese strings are used both for the
 * JP language mode and as decorative typographic accents throughout the UI.
 */
export const dict: Dict = {
  "nav.explore": { en: "Explore", jp: "探索" },
  "nav.how": { en: "How It Works", jp: "仕組み" },
  "nav.pulse": { en: "MangaPulse", jp: "マンガパルス" },
  "nav.token": { en: "Token", jp: "トークン" },
  "nav.signin": { en: "Sign In", jp: "ログイン" },
  "nav.launch": { en: "Launch App", jp: "アプリを開く" },

  "hero.tag": { en: "Spoiler-safe · Fan-powered · Built for readers", jp: "ネタバレなし・ファン主導" },
  "hero.title": { en: "Predict What Happens Next in Manga", jp: "次に何が起こるかを予測する" },
  "hero.sub": {
    en: "MangaMirai turns manga theories into simple spoiler-safe predictions. Make your call before the next chapter drops, track your accuracy, and climb the fan leaderboard.",
    jp: "マンガの考察をネタバレなしの予測に。次の話が出る前に予想し、的中率を追い、ランキングを駆け上がろう。",
  },
  "hero.micro": {
    en: "Chapter theories · Anime announcements · Rankings · Fandom trends",
    jp: "チャプター考察・アニメ化発表・ランキング・ファンダムトレンド",
  },
  "hero.cta1": { en: "Explore Predictions", jp: "予測を見る" },
  "hero.cta2": { en: "Create Account", jp: "アカウント作成" },

  "common.predict": { en: "Predict", jp: "予測する" },
  "common.probability": { en: "Community probability", jp: "コミュニティ確率" },
  "common.closes": { en: "Closes", jp: "締切" },
  "common.viewall": { en: "View all", jp: "すべて見る" },

  "dash.overview": { en: "Overview", jp: "概要" },
  "dash.explore": { en: "Explore", jp: "探索" },
  "dash.picks": { en: "My Picks", jp: "自分の予測" },
  "dash.pulse": { en: "MangaPulse", jp: "マンガパルス" },
  "dash.leaderboard": { en: "Leaderboard", jp: "ランキング" },
  "dash.profile": { en: "Profile", jp: "プロフィール" },
  "dash.settings": { en: "Settings", jp: "設定" },
};

type I18nCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: (key: string) => string;
};

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("mm-lang")) as Lang | null;
    if (saved === "en" || saved === "jp") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("mm-lang", l);
  };

  const toggle = () => setLang(lang === "en" ? "jp" : "en");

  const t = (key: string) => {
    const entry = dict[key];
    if (!entry) return key;
    return entry[lang];
  };

  return <Ctx.Provider value={{ lang, setLang, toggle, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
