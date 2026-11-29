import { registerEvent } from "../register-event";
import { HydraApi } from "@main/services";

const selfHostedAuthenticate = async (
  _event: Electron.IpcMainInvokeEvent,
  serverUrl: string,
  username: string,
  password: string,
  register: boolean
) => {
  await HydraApi.selfHostedAuth(serverUrl, username, password, register);
  return { ok: true };
};

registerEvent("selfHostedAuthenticate", selfHostedAuthenticate);
