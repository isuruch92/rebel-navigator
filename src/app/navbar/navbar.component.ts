import { ChangeDetectionStrategy, Component } from "@angular/core";
import { StateService } from "../_service/state/state.service";

@Component({
  selector: "app-navbar",
  standalone: true,
  templateUrl: "./navbar.component.html",
  styleUrls: ["./navbar.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  private readonly LOGO_DEFAULT = "assets/rebel-alliance-logo.svg";
  private readonly LOGO_WHITE = "assets/rebel-alliance-logo-white.svg";

  dark = false;
  public logoUrl = this.LOGO_DEFAULT;
  constructor(private stateService: StateService) {}

  toggleTheme() {
    this.dark = !this.dark;
    this.logoUrl = this.dark ? this.LOGO_WHITE : this.LOGO_DEFAULT;
    this.stateService.emitThemeToggle(this.dark);
  }
}
