import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { registrationForRequest } from "./registration";

const mocks = vi.hoisted(() => ({
  lookup: vi.fn(),
  getProject: vi.fn(),
  createAuthorization: vi.fn(),
  transport: vi.fn(),
}));

vi.mock("@/lib/server/login-app", () => ({ lookupApp: mocks.lookup }));
vi.mock("@/lib/server/zitadel", () => ({ createServerTransport: mocks.transport }));
vi.mock("@zitadel/client", () => ({
  createClientFor: () => () => ({ getProject: mocks.getProject, createAuthorization: mocks.createAuthorization }),
}));

const config = { baseUrl: "https://identity.example.com" };

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("LOGIN_REGISTRATION_HIGHRANK_WEB_TOKEN", "fixture");
  mocks.getProject.mockResolvedValue({ project: { name: "highrank", organizationId: "owner" } });
});

afterEach(() => vi.unstubAllEnvs());

test("private apps cannot register even when the project has a registration account", async () => {
  mocks.lookup.mockResolvedValue({ name: "highrank-local", projectId: "project" });
  expect(await registrationForRequest(config, "oidc_request")).toBeUndefined();
  expect(mocks.transport).not.toHaveBeenCalled();
});

test("registration requires a real OIDC auth request", async () => {
  expect(await registrationForRequest(config)).toBeUndefined();
  expect(mocks.lookup).not.toHaveBeenCalled();
});

test("uses the project account to grant only user on the app's project", async () => {
  mocks.lookup.mockResolvedValue({ name: "highrank-web", projectId: "project" });
  const registration = await registrationForRequest(config, "oidc_request");
  expect(mocks.lookup).toHaveBeenCalledWith(config, "request", expect.any(AbortSignal));
  expect(mocks.transport).toHaveBeenCalledWith("fixture", config);
  expect(registration?.organization).toBe("owner");
  expect(await registration?.grantUser("new-person")).toBe(true);
  expect(mocks.createAuthorization).toHaveBeenCalledWith(
    { organizationId: "owner", projectId: "project", userId: "new-person", roleKeys: ["user"] },
    expect.anything(),
  );
});
