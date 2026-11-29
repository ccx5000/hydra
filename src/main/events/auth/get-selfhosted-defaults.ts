import { registerEvent } from "../register-event";
import { HydraApi } from "@main/services";

const getSelfHostedDefaults = async () => {
  return {
    serverUrl: HydraApi.getSelfHostedBaseUrl(),
    enabled: HydraApi.isSelfHostedAuthEnabled(),
  };
};

registerEvent("getSelfHostedDefaults", getSelfHostedDefaults);
