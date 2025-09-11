import { Component, OnInit } from "@angular/core";
import { DateAdapter } from "@angular/material";
import { Location } from "@angular/common";
import { Personal } from "./../../../models/personal";
import { PersonalService } from "./../../../services/personal.service";
import { SnackBarService } from "app/services/snackbar.service";

@Component({
  moduleId: module.id,
  selector: "app-new-personal",
  templateUrl: "./new-personal.component.html",
  styleUrls: ["./new-personal.component.scss"],
})
export class NewPersonalComponent implements OnInit {
  personal = new Personal();
  gender = "u";
  startDate: Date;

  constructor(
    private readonly location: Location,
    private readonly ps: PersonalService,
    private readonly snackBar: SnackBarService,
    private readonly dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale("nb-NO");
  }

  ngOnInit() {
    this.setDatePickerStart();
  }

  newPersonal(): void {

    // Om noen verdier mangler
    if (!this.personal.fornavn) {
      this.snackBar.showMissingInputFeedback("Fornavn");
      return;
    }
    if (!this.personal.etternavn) {
      this.snackBar.showMissingInputFeedback("Etternavn");
      return;
    }
    if (!this.personal.telefon) {
      this.snackBar.showMissingInputFeedback("Telefon");
      return;
    }
    if (!this.personal.fodselsdato) {
      this.snackBar.showMissingInputFeedback("Fødselsdato");
      return;
    }
    if (!this.personal.gateadresse) {
      this.snackBar.showMissingInputFeedback("Gateadresse");
      return;
    }
    if (!this.personal.postnummerid) {
      this.snackBar.showMissingInputFeedback("Postnummer");
      return;
    }

    if (!this.personal.epost) {
      this.snackBar.showMissingInputFeedback("E-post");
      return;
    }

    // Om verdier har feil format
    if (this.personal.telefon.length >= 4 && this.personal.telefon.length <= 13) {
      this.snackBar.showCustomFeedback("Telefonnummer må være mellom 4 og 13 siffer");
      return;
    }

    if (this.personal.postnummerid.toString().length != 4) {
      this.snackBar.showCustomFeedback("Postnummer må være 4 siffer");
      return;
    }

    if (!this.personal.epost.includes("@")) {
      this.snackBar.showCustomFeedback("E-post adressen er ugyldig.", 2000);
      return;
    }

    this.personal.kjonn = this.gender;

    let newDate = this.personal.fodselsdato;
    let timeZone = newDate.getTimezoneOffset();
    newDate.setMinutes(-timeZone);
    this.personal.fodselsdato = newDate;

    // Legger til nytt person i database
    this.ps.insertPersonal(this.personal).then((success) => {
      if (success) {
        this.ps.getPersonell().then((personnel) => {
          this.personal.id = personnel[0].id;
          console.log(JSON.stringify(this.personal));
          if (this.personal.profileImg) {
            this.ps
              .uploadProfileImg(this.personal.profileImg, this.personal)
              .then((uploaded) => {
                if (!uploaded) {
                  this.snackBar.showCustomFeedback(
                    "Error uploading profile image."
                  );
                }
              });
          }
        });
        this.ps.resetSearchPersonnel();
        this.back();
      }
    });
  }

  _checkKeyPressDigit(event: any): void {
    const pattern = /^\d*$/;
    const inputChar = String.fromCharCode(event.charCode);
    if (!pattern.test(inputChar)) {
      if (event.charCode === 0) {
        return;
      } else {
        event.preventDefault();
      }
    }
  }

  setDatePickerStart(): void {
    const year = new Date(Date.now()).getFullYear();
    this.startDate = new Date(year - 25, 0, 1);
  }

  // NAVIGATION
  back() {
    this.location.back();
  }
}
