import { ChangeDetectionStrategy, Component, DOCUMENT, inject, OnDestroy } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { RouterOutlet } from "@angular/router";
import { NavbarComponent } from "./navbar/navbar.component";
import { StateService } from "./_service/state/state.service";

@Component({
  selector: "app-root",
  templateUrl: "./app.component.html",
  styleUrls: ["./app.component.scss"],
  imports: [RouterOutlet, NavbarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnDestroy {
  private readonly body = inject(DOCUMENT).body;

  constructor() {
    // Material dialogs and snackbars are rendered outside app-root.
    inject(StateService).themeToggle$.pipe(takeUntilDestroyed()).subscribe(dark => {
      this.body.classList.toggle("theme-dark", dark);
    });
  }

  ngOnDestroy() {
    this.body.classList.remove("theme-dark");
  }
}
