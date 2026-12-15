import { SCREEN_NAMES, type Theme } from "../contract";
import { ZitadelFrame } from "./frame";
import { ZitadelScreen } from "./screen";

export const theme: Theme = {
  Frame: ZitadelFrame,
  screens: Object.fromEntries(SCREEN_NAMES.map((name) => [name, ZitadelScreen])) as Theme["screens"],
};
