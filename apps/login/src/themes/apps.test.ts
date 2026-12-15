import { expect, test } from "vitest";
import { appEntries, findAppByKey } from "./apps";

test("registry covers the development OIDC apps and opens registration for HighRank web only", () => {
  expect(appEntries.map(({ key }) => key).sort()).toEqual([
    "attendance-thanu-local",
    "attendance-thanu-web",
    "deed-tools-local",
    "deed-tools-web",
    "gst-web",
    "highrank-local",
    "highrank-web",
    "itr360-web",
    "projekt-colors-local",
    "projekt-colors-web",
    "vii-ventures-local",
    "vii-ventures-web",
  ]);
  expect(appEntries.filter(({ registration }) => registration).map(({ key }) => key)).toEqual(["highrank-web"]);
  expect(findAppByKey("highrank-web")?.theme).toBe("highrank");
  expect(findAppByKey("gst-web")?.theme).toBe("zitadel");
  expect(findAppByKey("unknown")).toBeUndefined();
});
