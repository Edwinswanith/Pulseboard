import { DemoCapableProvider } from "./baseProvider";

export class WebDashboardProvider extends DemoCapableProvider {
  constructor() {
    super(
      "web",
      "Web Dashboard",
      "Web shows synced health dashboard only. Connect a device or sync to load your data."
    );
  }

  async requestPermissions() {
    this.permissionStatus = "demo" as const;
    this.demoMode = true;
    return this.permissionStatus;
  }
}
