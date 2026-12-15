import "server-only";

import { createServiceForHost } from "@/lib/server/service";
import { getAuthRequest, type ServiceConfig } from "@/lib/server/zitadel";
import { ApplicationService } from "@zitadel/proto/zitadel/application/v2/application_service_pb";

export async function lookupApp(config: ServiceConfig, authRequestId: string, signal?: AbortSignal) {
  const { authRequest } = await getAuthRequest({ serviceConfig: config, authRequestId, signal });
  if (!authRequest?.clientId) return undefined;

  const apps = await createServiceForHost(ApplicationService, config);
  const result = await apps.listApplications(
    {
      filters: [{ filter: { case: "clientIdFilter", value: { clientId: authRequest.clientId } } }],
    },
    { signal },
  );
  return result.applications.length === 1 ? result.applications[0] : undefined;
}
