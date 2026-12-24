import { provideAppInitializer, provideZoneChangeDetection } from "@angular/core";
import { AppComponent } from "./app/app.component";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideHttpClient } from "@angular/common/http";
import { provideRouter } from "@angular/router";

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    // Keep the splash screen mounted while the Rebel Navigator intro plays.
    provideAppInitializer(() => new Promise<void>(resolve => setTimeout(resolve, 1500))),
    provideHttpClient(),
    provideRouter([
      {
        path: "dashboard",
        loadComponent: () =>
          import("./app/locator-dashboard/locator-dashboard.component").then(
            (module) => module.LocatorDashboardComponent
          ),
      },
      { path: "", redirectTo: "dashboard", pathMatch: "full" },
      { path: "**", redirectTo: "dashboard", pathMatch: "full" },
    ]),
  ],
}).catch((err) => console.error(err));
