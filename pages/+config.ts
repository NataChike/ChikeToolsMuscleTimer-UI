import type { Config } from "vike/types";
import vikeReact from "vike-react/config";

export default {
  extends: [vikeReact],
  prerender: true,
  clientRouting: false,
  lang: "ja",
  title: "マッスルタイマー | 自分だけのメニューが作れる高性能タイマー | ちけの便利ツール",
  description: "マッスルタイマーはセット数やステップを設定し、自分だけのメニューが作れる高性能タイマーです。",
} satisfies Config;
