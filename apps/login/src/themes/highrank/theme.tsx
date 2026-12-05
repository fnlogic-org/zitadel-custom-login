import { SCREEN_NAMES, type Theme } from "../contract";
import { HighRankFrame } from "./frame";
import { HighRankScreen } from "./screen";

export const theme: Theme = {
  Frame: HighRankFrame,
  screens: Object.fromEntries(SCREEN_NAMES.map((name) => [name, HighRankScreen])) as Theme["screens"],
  stylesheet: "themes/highrank/theme.css",
  copy: {
    en: () => import("./messages/en.json"),
  },
};
