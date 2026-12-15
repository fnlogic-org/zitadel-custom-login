import { SCREEN_NAMES, type Theme } from "../contract";
import { HighRankFrame } from "./frame";
import { makeHighRankScreen } from "./screen";

export const theme: Theme = {
  Frame: HighRankFrame,
  screens: Object.fromEntries(SCREEN_NAMES.map((name) => [name, makeHighRankScreen(name)])) as Theme["screens"],
  stylesheet: "themes/highrank/theme.css",
  colorScheme: "light",
  placeRegistrationAfterIdp: true,
  idpLabelsFromCopy: true,
  copy: {
    en: () => import("./messages/en.json"),
  },
};
