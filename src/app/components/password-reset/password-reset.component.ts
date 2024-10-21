import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { AccountService } from "./../../services/account.service";
import { SnackBarService } from "app/services/snackbar.service";
import { RouteConstants } from "app/constants";

@Component({
  moduleId: module.id,
  selector: "app-password-reset",
  templateUrl: "./password-reset.component.html",
  styleUrls: ["./password-reset.component.scss"],
})
export class PasswordResetComponent {
  password = {
    new: "",
    repeat: "",
  };
  settingPassword = false;
  username: string;
  code: string;

  constructor(
    private router: Router,
    public snackBar: SnackBarService,
    private accService: AccountService
  ) {

    this.getPasswordFromQueryParams();
  }


  getPasswordFromQueryParams() {
    let urlParams = new URLSearchParams(window.location.search);
    if (urlParams.size === 0) { urlParams = new URLSearchParams(window.location.hash.replace("/#/", "")); }
    this.username = urlParams.get("username");
    this.code = urlParams.get("kode");
  }

  passwordReset() {
    this.accService
      .resetPassword(this.username, this.password.new, this.code)
      .then((result) => {
        if (result.status === 400) {
          this.snackBar.showCustomFeedback(
            "Forandring av passord mislyktes. Prøv igjen senere.",
            5000
          );
        }
        if (result.status === 200) {
          this.openSuccessSnackBar();
          this.settingPassword = false;
          this.router.navigate([RouteConstants.Login]);
        }
        return;
      })
      .catch((error) => {
        this.settingPassword = false;
        if (error.status === 400) {
          this.snackBar.showCustomFeedback(
            "Forandring av passord mislyktes. Prøv igjen senere.",
            5000
          );
          return;
        }
      });
  }

  passwordChecker() {
    let errorMessages: string[] = [];
    this.settingPassword = true;
    if (this.password.new !== this.password.repeat) {
      errorMessages.push("Passordene er ikke like.");
      this.settingPassword = false;
    }
    if (this.password.new.length < 8) {
      errorMessages.push("Passordet må være lengre enn 8 tegn.");
      this.settingPassword = false;
    }

    if (!this.hasUpperCaseChars(this.password.new)) {
      errorMessages.push("Passordet må inneholde minimum én stor bokstav.");
      this.settingPassword = false;
    }
    if (!this.hasNumericalChars(this.password.new)) {
      errorMessages.push("Passordet må inneholde minimum ett tall.");
      this.settingPassword = false;
    }

    if (!this.username) {
      errorMessages.push("Du må skrive inn brukernavnet ditt.");
      this.settingPassword = false;
    }

    if (!this.code) {
      errorMessages.push("Du må lime inn koden du fikk på mail.");
      this.settingPassword = false;
    }

    if (errorMessages.length > 0) {
      this.snackBar.showCustomFeedback(errorMessages.join("\n"), 5000);
      return;
    }

    this.passwordReset();
  }

  openSuccessSnackBar() {
    this.snackBar.showCustomFeedback(
      "Du kan nå logge inn med det nye passordet!",
      5000
    );
  }

  hasNumericalChars(str) {
    for (let i = 0; i < str.length; i++) {
      if (!isNaN(str.charAt(i))) {
        return true;
      }
    }
    return false;
  }

  hasUpperCaseChars(str: string) {
    for (let i = 0; i < str.length; i++) {
      if (str.charAt(i) === str.charAt(i).toUpperCase()) {
        return true;
      }
    }
    return false;
  }
}
