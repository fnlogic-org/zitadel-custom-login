import "server-only";

import { lookupApp } from "@/lib/server/login-app";
import { createServerTransport, type ServiceConfig } from "@/lib/server/zitadel";
import { findAppByKey } from "@/themes/apps";
import { createClientFor } from "@zitadel/client";
import { AuthorizationService } from "@zitadel/proto/zitadel/authorization/v2/authorization_service_pb";
import { ProjectService } from "@zitadel/proto/zitadel/project/v2beta/project_service_pb";

export async function registrationForRequest(config: ServiceConfig, requestId?: string) {
  if (!requestId?.startsWith("oidc_")) return undefined;
  try {
    const app = await lookupApp(config, requestId.slice(5), AbortSignal.timeout(5000));
    if (!app?.projectId || !findAppByKey(app.name)?.registration) return undefined;

    const setting = "LOGIN_REGISTRATION_" + app.name.toUpperCase().replaceAll("-", "_") + "_TOKEN";
    const token = process.env[setting];
    if (!token) return undefined;

    // Resolve the owner with the project account so a same-named app in another
    // project cannot use this registration setting to create people.
    const transport = createServerTransport(token, config);
    const projects = createClientFor(ProjectService)(transport);
    const { project } = await projects.getProject({ id: app.projectId }, { timeoutMs: 5000 });
    if (!project?.organizationId || project.name !== app.name.slice(0, app.name.lastIndexOf("-"))) return undefined;
    const organization = project.organizationId;
    const grants = createClientFor(AuthorizationService)(transport);

    return {
      organization,
      async grantUser(userId: string) {
        try {
          await grants.createAuthorization(
            { organizationId: organization, projectId: app.projectId, userId, roleKeys: ["user"] },
            { timeoutMs: 5000 },
          );
          return true;
        } catch {
          return false;
        }
      },
    };
  } catch {
    return undefined;
  }
}
