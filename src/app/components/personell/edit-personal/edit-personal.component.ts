import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  KeyValueDiffers,
} from "@angular/core";
import { Router } from "@angular/router";
import { Location } from "@angular/common";
import { MatDialog, DateAdapter, MatTabChangeEvent } from "@angular/material";

import { Personal, PersonalFil, PersonalKort } from "app/models/personal";
import { Paarorende } from "app/models/paarorende";
import { HistorieKursPersonal } from "app/models/kurs";
import { PersonalService } from "app/services/personal.service";
import { GrupperService } from "app/services/grupper.service";
import { HistorieService } from "app/services/historie.service";
import { KursService } from "app/services/kurs.service";
import { AccountService } from "app/services/account.service";
import { ScreenService } from "app/services/screen.service";
import { SnackBarService } from "app/services/snackbar.service";
import { Historie } from "app/models/historie";
import { Gruppe, GruppeAssociatedModel } from "app/models/grupper";
import { DeleteDialogComponent } from "app/dialogs/delete-dialog/delete-dialog.component";
import {
  RouteConstants,
  EntityNameConstants,
  SessionConstants,
} from "app/constants";

@Component({
  moduleId: module.id,
  selector: "app-edit-personal",
  templateUrl: "./edit-personal.component.html",
  styleUrls: ["./edit-personal.component.scss"],
})
export class EditPersonalComponent implements OnInit {
  @ViewChild("fileLoader") fileLoader: ElementRef;
  personal: Personal;
  personalGrupper: Set<any> = new Set<any>();
  startDate: Date;
  genderCheck = false;
  pingvinTotal = 0;
  viewedFile: any;
  gruppeHistorie: Historie[] = [];
  associatedGrupper: GruppeAssociatedModel[] = [];
  associatedGruppeId: number;
  fileHasGroupConnection: boolean;
  personalHistorie: Historie[] = [];
  personalKurs: HistorieKursPersonal[] = [];
  internkort: PersonalKort[] = [];
  paarorende: Paarorende[] = [];
  filer: PersonalFil[] = [];
  uploadFiler: any[] = [];
  isTilskuer: boolean;
  isAdmin: boolean;
  smallScreen: boolean;
  pdfSource: any;
  imageSource: string;
  tabIndex = 0;
  differ: any;

  constructor(
    private readonly location: Location,
    private readonly ps: PersonalService,
    private readonly gs: GrupperService,
    private readonly hs: HistorieService,
    private readonly ks: KursService,
    private readonly as: AccountService,
    private readonly ss: ScreenService,
    private readonly router: Router,
    private readonly snackBar: SnackBarService,
    private readonly dialog: MatDialog,
    private readonly dateAdapter: DateAdapter<Date>,
    differs: KeyValueDiffers
  ) {
    this.dateAdapter.setLocale("nb-NO");
  }

  ngOnInit() {
    this.ps.selectedPersonal.subscribe((result) => {
      this.personal = result;

      this.getPersonalGrupper();
      this.getPersonalHistorie();

      this.ps.paarorende.subscribe((response) => {
        this.paarorende = response;
      });
      
      this.ps.personalKort.subscribe((response) => {
        this.internkort = response;
      });

      this.getKursForPersonal(this.personal);
      this.checkForGender(this.personal);

      this.as
        .getAssociatedGrupper(
          JSON.parse(sessionStorage.getItem(SessionConstants.LoggedInUser)).id
        )
        .then((subResult) => {
          this.associatedGrupper = subResult;
        });
        this.getAllFiles(this.personal);
        this.setDatePickerStart();
      });

    this.isAdmin = this.as.isAdmin();
    if (!this.isAdmin) {
      this.fileHasGroupConnection = true;
    }
    
    this.isTilskuer = this.as.isTilskuer();

    this.ss.smallScreen.subscribe((response) => {
      this.smallScreen = response;
    });
    
    this.setExistingIndex();
  }

  onLinkClick($event: MatTabChangeEvent) {
    sessionStorage.setItem(
      SessionConstants.TabEditPersonnel,
      $event.index.toString()
    );
    if ($event.index === 3) {
      this.setPersonalGrupper();
    }
  }

  setExistingIndex() {
    const existingIndex = sessionStorage.getItem(
      SessionConstants.TabEditPersonnel
    );
    if (existingIndex != null) {
      this.tabIndex = Number.parseInt(existingIndex);
    }
  }

  checkForGender(personal: Personal) {
    if (personal.kjonn === "m") {
      this.genderCheck = true;
    }
  }

  openDeletePaarorendeDialog(paarorende: Paarorende) {
    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      data: paarorende.navn,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.ps.deletePaarorende(paarorende);
      }
    });
  }

  setDatePickerStart() {
    let fodselsdato = this.personal.fodselsdato;
    if (fodselsdato != null) {
      fodselsdato = new Date(fodselsdato);
      this.startDate = new Date(
        fodselsdato.getFullYear(),
        fodselsdato.getMonth(),
        fodselsdato.getDate()
      );
    } else {
      this.startDate = new Date(new Date(Date.now()).getFullYear() - 25, 0, 1);
    }
  }

  updatePersonal() {

    // Manglende verdier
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

    // Feil format
    if (!this.isBirthDateConsistent(this.personal.fodselsdato)) {
      this.snackBar.showCustomFeedback(
        "Fødselsdatoen har feil formatering - DD.MM.ÅÅÅÅ",
        3000
      );
      return;
    }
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
    
    this.ps.updatePersonal(this.personal);
  }

  addPaarorende() {
    this.router.navigate([
      RouteConstants.Frame + "/" + RouteConstants.NewContact,
    ]);
  }

  editPaarorende(paaroende: Paarorende) {
    if (!this.isTilskuer) {
      this.ps.selectPaarorende(paaroende);
      this.router.navigate([
        RouteConstants.Frame + "/" + RouteConstants.EditContact,
      ]);
    }
  }

  addInternkort() {
    this.router.navigate([
      RouteConstants.Frame + "/" + RouteConstants.NewInternalCard,
    ]);
  }

  editInternkort(internkort) {
    if (!this.isTilskuer) {
      this.ps.selectInternkort(internkort);
      this.router.navigate([
        RouteConstants.Frame + "/" + RouteConstants.EditInternalCard,
      ]);
    }
  }

  openDeleteInternkortDialog(internkort: PersonalKort) {
    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      data: "kort " + internkort.kortnummer,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.ps.deleteInternkort(internkort);
      }
    });
  }

  /**
   * Will check if input is numbers, if not prevent keyinput
   */
  _checkKeyPressDigit(event: any) {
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

  getPersonalGrupper() {
    this.ps.getAllGrupper().then((response) => {
      this.gruppeHistorie = response;
      this.setPersonalGrupper();
    });
  }

  setPersonalGrupper() {
    this.personalGrupper.clear();
    const grupper: Gruppe[] = JSON.parse(
      sessionStorage.getItem(SessionConstants.AllGroups)
    );
    this.gruppeHistorie.forEach((historie) => {
      const gruppenavn = grupper.find((g) => g.id === historie.id_gruppe).navn;
      this.personalGrupper.add({ id: historie.id_gruppe, navn: gruppenavn });
    });
  }

  getPersonalHistorie() {
    this.hs.getAllPersonalHistorie(this.personal.id).then((response) => {
      this.personalHistorie = response;
      this.calculatePingvinPoeng();
    });
  }

  openDeleteKursHistorieDialog(historie: HistorieKursPersonal) {
    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      data: "koblingen til '" + historie.kursnavn + "'",
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.removeKursHistorie(historie);
      }
    });
  }

  removeKursHistorie(historie: HistorieKursPersonal) {
    this.ks.removeKursHistorie(historie.id).then((success) => {
      if (success) {
        this.personalKurs.splice(this.personalKurs.indexOf(historie), 1);
      }
    });
  }

  openDeleteGruppeHistorieDialog(historie: Historie) {
    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      data: EntityNameConstants.History.toLowerCase(),
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.removePersonalHistorie(historie);
      }
    });
  }

  removePersonalHistorie(historie: Historie) {
    this.hs.deleteHistorie(historie.id).then((success) => {
      if (success) {
        this.personalHistorie.splice(
          this.personalHistorie.indexOf(historie),
          1
        );
      }
    });
  }

  openDeleteFileDialog(fil: PersonalFil) {
    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      data: fil.filename,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.removeFil(fil);
      }
    });
  }

  removeFil(fil: PersonalFil) {
    this.ps.removeFil(fil).then((success) => {
      if (success) {
        this.filer.splice(this.filer.indexOf(fil), 1);
        this.imageSource = null;
        this.pdfSource = null;
      }
    });
  }

  async getAllFiles(personal: Personal): Promise<any> {
    const response = await this.ps.getAllFilerForPersonal(personal);
    const filer = response.json();
    if (this.as.isAdmin()) {
      this.filer = filer;
    } else {
      this.filer = this.filterFiles(filer);
    }
  }

  filterFiles(filer: PersonalFil[]): PersonalFil[] {
    const gruppeFiler = filer.filter((fil) => fil.gruppekobling != null);
    gruppeFiler.forEach((fil) => {
      if (!this.isValidGroupAdmin(fil.gruppekobling)) {
        gruppeFiler.splice(gruppeFiler.indexOf(fil));
      }
    });
    return gruppeFiler;
  }

  pickFile(event: EventTarget) {
    const eventObj: MSInputMethodContext = <MSInputMethodContext>event;
    const target: HTMLInputElement = <HTMLInputElement>eventObj.target;
    const files: FileList = target.files;
    if (files.length > 0) {
      this.uploadFiler.push(files[0]);
    }
  }

  setUploadGroup(gruppe: GruppeAssociatedModel) {
    this.associatedGruppeId = gruppe.id;
  }

  removeUploadFile(file: File) {
    const index = this.uploadFiler.indexOf(file);
    this.uploadFiler.splice(index, 1);
    this.fileLoader.nativeElement.value = "";
  }

  uploadPersonalFiles() {
    if (this.associatedGruppeId == null && this.fileHasGroupConnection) {
      this.snackBar.showCustomFeedback(
        "Du må velge en gruppekobling for opplastingen.",
        3000
      );
      return;
    }
    if (!this.isValidGroupAdmin(this.associatedGruppeId)) {
      this.snackBar.showCustomFeedback(
        "Du har ikke rettighetene til å laste opp filer til denne gruppen.",
        3000
      );
      return;
    }
    if (this.fileHasGroupConnection) {
      this.uploadFiler.forEach((file) => {
        this.ps
          .uploadFileToGruppe(file, this.personal.id, this.associatedGruppeId)
          .then((success) => {
            this.handleFileUploadResponse(success, file);
          });
      });
    } else {
      this.uploadFiler.forEach((file) => {
        this.ps.uploadFile(file, this.personal.id).then((success) => {
          this.handleFileUploadResponse(success, file);
        });
      });
    }
  }

  handleFileUploadResponse(success: boolean, file: File) {
    if (success) {
      const index = this.uploadFiler.indexOf(file);

      this.uploadFiler.splice(index, 1);
      this.getAllFiles(this.personal);
      this.fileLoader.nativeElement.value = "";
    }
  }

  downloadFile() {
    this.ps.downloadFile(this.viewedFile);
  }

  goToGruppe(historie: Historie) {
    this.gs.getGruppe(historie.id_gruppe).then((response) => {
      this.gs.selectGruppe(response.json());
      this.router.navigate([
        RouteConstants.Frame + "/" + RouteConstants.GroupView,
      ]);
    });
  }

  newHistorie() {
    this.router.navigate([
      RouteConstants.Frame + "/" + RouteConstants.NewPersonHistory,
    ]);
  }

  editHistorie(historie: Historie) {
    if (!this.isTilskuer) {
      this.hs.selectHistorie(historie);
      this.router.navigate([
        RouteConstants.Frame + "/" + RouteConstants.EditPersonHistory,
      ]);
    }
  }

  calculatePingvinPoeng() {
    let total = 0;
    for (const element of this.personalHistorie) {
      total = total + element.pingvinPoeng;
    }
    this.pingvinTotal = total;
  }

  getKursForPersonal(personal: Personal) {
    this.hs.getAllPersonalKurs(this.personal).then((response) => {
      this.personalKurs = response.json();
    });
  }

  navigateToKurs(kurs: HistorieKursPersonal) {
    this.ks.getKurs(kurs.kursId).then((response) => {
      this.router.navigate([
        RouteConstants.Frame + "/" + RouteConstants.CourseView,
      ]);
    });
  }

  clickFileLoader() {
    this.fileLoader.nativeElement.click();
  }

  previewFile(fil: any) {
    // Removes the preview if the same file is clicked
    if (this.viewedFile != null && this.viewedFile.filename === fil.filename) {
      this.pdfSource = null;
      this.imageSource = null;
      this.viewedFile = null;
      return;
    }
    if (fil.filetype.toLowerCase() === "pdf") {
      this.imageSource = null;
      this.pdfSource = this.ps.previewPdf(fil.id);
    }
    if (
      fil.filetype.toLowerCase() === "jpg" ||
      fil.filetype === "jpeg" ||
      fil.filetype === "png"
    ) {
      this.pdfSource = null;
      this.imageSource = this.ps.previewImage(fil.id);
    }
    this.viewedFile = fil;
  }

  private isBirthDateConsistent(birthDate: any): boolean {
    birthDate = birthDate.toString();
    const pattern = new RegExp("[0-9]{2}.[0-9]{2}.[0-9]{2}");
    return pattern.test(birthDate);
  }

  // AUTHORITY
  isValidGroupAdmin(groupId: number): boolean {
    return this.as.isValidGroupAdmin(groupId, this.associatedGrupper);
  }

  // NAVIGATION
  back() {
    this.location.back();
  }
}
