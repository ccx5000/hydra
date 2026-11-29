import { ipcMain } from "electron";
import { WindowManager } from "@main/services";

ipcMain.handle("closeSelfHostedAuthWindow", () => {
  WindowManager.closeSelfHostedAuthWindow();
});
