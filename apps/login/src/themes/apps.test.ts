import { describe, expect, test } from "vitest";
import { appEntries, findAppByClientId, findAppByKey } from "./apps";

describe("appEntries", () => {
  test("keys are unique", () => {
    const keys = appEntries.map((a) => a.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  test("client ids are unique", () => {
    const ids = appEntries.map((a) => a.clientId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("lookups return undefined for unknown values", () => {
    expect(findAppByClientId("nope")).toBeUndefined();
    expect(findAppByKey("nope")).toBeUndefined();
  });
});
