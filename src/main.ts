import { importProvidersFrom, APP_INITIALIZER, provideZoneChangeDetection } from "@angular/core";
import { AppComponent } from "./app/app.component";
import { BrowserModule, bootstrapApplication } from "@angular/platform-browser";
import {
  provideHttpClient,
  withInterceptorsFromDi,
} from "@angular/common/http";
import { provideAnimations } from "@angular/platform-browser/animations";
import { MatSnackBarModule } from "@angular/material/snack-bar";
import { MatDialogModule } from "@angular/material/dialog";
import { provideRouter } from "@angular/router";

// this is just for showing the splash screen
export function loadCrucialData() {
  return function () {
    return delay(1500);
  };
}

export function delay(delay: number) {
  return function () {
    return new Promise(function (resolve) {
      setTimeout(resolve, delay);
    });
  };
}

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    {
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: loadCrucialData(),
    },
    importProvidersFrom(BrowserModule),
    importProvidersFrom(MatSnackBarModule),
    importProvidersFrom(MatDialogModule),
    provideHttpClient(withInterceptorsFromDi()),
    provideAnimations(),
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
