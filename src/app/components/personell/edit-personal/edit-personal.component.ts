import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { DeleteKursDialogComponent } from './../../../dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialogComponent } from './../../../dialogs/delete-paarorende/delete-paarorende.component';
import { DeleteInternkortDialogComponent } from './../../../dialogs/delete-internkort/delete-internkort.component';
import { Personal } from './../../../models/personal';
import { Paarorende } from './../../../models/paarorende';
import { KursListItemForPersonal } from '../../../models/kurs';
import { PersonalService } from './../../../services/personal.service';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { KursService } from '../../../services/kurs.service';
import { AccountService } from './../../../services/account.service';
import { ScreenService } from './../../../services/screen.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { Historie } from './../../../models/historie';
import { Gruppe, GruppeAssoc } from 'app/models/grupper';
import { DeleteFilDialogComponent } from 'app/dialogs/delete-fil/delete-fil.component';
import { SecurePipe } from 'app/pipes/secure-pipe';
import { SafeUrl } from '@angular/platform-browser/platform-browser';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-edit-personal',
    templateUrl: './edit-personal.component.html',
    styleUrls: ['./edit-personal.component.scss']
})

export class EditPersonalComponent implements OnInit {
    @ViewChild('fileLoader') fileLoader: ElementRef;
    @ViewChild('imgLoader') imgLoader: ElementRef;
    personal: Personal;
    genderCheck = false;
    profileImg: string;
    pingvinTotal = 0;
    file: File;
    viewedFile: any;
    gruppeHistorie: Historie[] = [];
    associatedGrupper: GruppeAssoc[] = [];
    personalHistorie: Historie[] = [];
    personalKurs: KursListItemForPersonal[] = [];
    filer: any[] = [];
    isTilskuer: boolean;
    smallScreen: boolean;
    pdfSource: any;
    imageSource: string;

    constructor(
        private location: Location,
        private ps: PersonalService,
        private gs: GrupperService,
        private hs: HistorieService,
        private ks: KursService,
        private as: AccountService,
        private ss: ScreenService,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog
    ) {
        this.profileImg = '';
    }

    ngOnInit() {
        this.ps.CheckForSelectedPersonal();
        this.ps.selectedPersonal.subscribe(result => {
            this.profileImg = '';
            this.personal = result;
            this.getProfileImg();
            this.getPersonalGrupper();
            this.getPersonalHistorie();
            this.getKursForPersonal(this.personal);
            this.checkForGender(this.personal);
            this.getAllFiles(this.personal);
        });

        this.isTilskuer = this.as.isTilskuer();
        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
    }

    checkForGender(personal: Personal) {
        if (personal.kjonn === 'm') {
            this.genderCheck = true;
        }
    }

    deletePaarorende(paarorende: Paarorende) {
        this.ps.deletePaarorende(paarorende);
    }

    openDeletePaarorendeDialog(paarorende: Paarorende) {
        const dialogRef = this.dialog.open(DeletePaarorendeDialogComponent, {
            data: paarorende
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deletePaarorende(paarorende); };
        });
    }

    savePersonal() {
        const result = this.ps.updatePersonal(this.personal);
        if (result) {
            const snackBarRef = this.snackBar.open(
                'Personalia til ' + this.personal.fornavn + ' ' + this.personal.etternavn + ' ble lagret.');
            setTimeout(function () {
                snackBarRef.dismiss();
            }, 2000);
        } else {
            const snackBarRef = this.snackBar.open('Noe gikk galt. Prøv igjen senere.');
        }
    }

    addPaarorende() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewContact]);
    }

    editPaarorende(paaroende: Paarorende) {
        if (!this.isTilskuer) {
            this.ps.selectPaarorende(paaroende);
            this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditContact]);
        }
    }

    addInternkort() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewInternalCard]);
    }

    editInternkort(internkort) {
        if (!this.isTilskuer) {
            this.ps.selectInternkort(internkort);
            this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditInternalCard]);
        }
    }

    openDeleteInternkortDialog(internkort) {
        const dialogRef = this.dialog.open(DeleteInternkortDialogComponent, {
            data: internkort
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deleteInternkort(internkort); };
        });
    }

    deleteInternkort(internkort) {
        this.ps.deleteInternkort(internkort);

    }

    _keyPress(event: any) {
        const pattern = /^[0-9]*$/;
        let string;
        const inputChar = String.fromCharCode(event.charCode);
        if (this.personal.postnummerid !== null) { string = this.personal.postnummerid.toString(); } else { string = ''; }
        if (!pattern.test(inputChar)) {
            if (event.charCode === 0) {
                return;
            } else {
                event.preventDefault();
            }
        }
    }

    onChange(event: EventTarget, type: string) {
        const eventObj: MSInputMethodContext = <MSInputMethodContext>event;
        const target: HTMLInputElement = <HTMLInputElement>eventObj.target;
        const files: FileList = target.files;
        this.file = files[0];
        if (type === 'image') {
            this.uploadImage(this.file);
        }
        if (type === 'file') {
            this.uploadFile(this.file);
        }
    }

    uploadImage(img) {
        this.ps.uploadProfileImg(img, this.personal)
            .then(
            response => {
                this.profileImg = '';
                this.getProfileImg();
            })
            .catch(
            error => {
                this.profileImg = '';
                this.getProfileImg();
            });
    }

    getProfileImg() {
        if (this.profileImg === '') {
            this.ps.getProfileImg(this.personal, false)
                .then(
                response => {
                    const obj = response.json();
                    if (obj != null) {
                        if (obj.filetype === 'jpg' || obj.filetype === 'jpeg') {
                            this.profileImg = 'data:image/jpg;base64,' + obj.base64;
                        } else if (obj.filetype === 'png') {
                            this.profileImg = 'data:image/PNG;base64,' + obj.base64;
                        } else {
                            this.profileImg = '';
                        }
                    }
                });
        }
    }

    getPersonalGrupper() {
        this.ps.getAllGrupper()
            .then(response => {
                this.gruppeHistorie = response;
            });
    }

    getPersonalHistorie() {
        this.hs.getAllPersonalHistorie(this.personal.id)
            .then(response => {
                this.personalHistorie = response;
                this.calculatePingvinPoeng();
            });
    }

    removePersonalHistorie(historie: Historie) {
        this.hs.deleteHistorie(historie.id)
            .then(response => {
                this.personalHistorie.splice(this.personalHistorie.indexOf(historie), 1);
            })
            .catch();
    }
    goToGruppe(historie: Historie) {
        this.gs.getGruppe(historie.id_gruppe)
            .then(response => {
                this.gs.selectGruppe(response.json());
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.GroupView]);
            });
    }

    newHistorie() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewPersonHistory]);
    }

    editHistorie(historie: Historie) {
        if (!this.isTilskuer) {
            this.hs.selectHistorie(historie);
            this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPersonHistory]);
        }
    }

    calculatePingvinPoeng() {
        let total = 0;
        for (let i = 0; i < this.personalHistorie.length; i++) {
            total = total + this.personalHistorie[i].pingvinPoeng;
        }
        this.pingvinTotal = total;
    }

    getKursForPersonal(personal: Personal) {
        this.hs.getAllPersonalKurs(this.personal)
            .then(
            response => {
                this.personalKurs = response.json();
            });
    }

    navigateToKurs(kurs: KursListItemForPersonal) {
        this.ks.getKurs(kurs.kursId)
            .then(response => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.CourseView]);
            });
    }

    getAllFiles(personal: Personal) {
        this.ps.getAllFilerForPersonal(personal)
            .then(response => {
                this.filer = response.json();
            });

    }

    pickFile(event: EventTarget) {
        const eventObj: MSInputMethodContext = <MSInputMethodContext>event;
        const target: HTMLInputElement = <HTMLInputElement>eventObj.target;
        const files: FileList = target.files;
        this.file = files[0];
        this.uploadFile(this.file);
    }

    uploadFile(img) {
        this.ps.uploadFile(img, this.personal)
            .then(response => {
                this.getAllFiles(this.personal);
            });
    }

    clickImgLoader() {
        this.imgLoader.nativeElement.click();
    }

    clickFileLoader() {
        this.fileLoader.nativeElement.click();
    }

    previewFile(fil: any) {
        if (fil.filetype.toLowerCase() === 'pdf') {
            // Stops request if the same file is chosen
            if (this.viewedFile != null && this.viewedFile.filename === fil.filename) {
                return;
            }
            this.imageSource = null;
            this.pdfSource = this.ps.previewPdf(fil.id);
        }
        if (fil.filetype.toLowerCase() === 'jpg' || fil.filetype === 'jpeg' || fil.filetype === 'png') {
            this.pdfSource = null;
            this.imageSource = this.ps.previewImage(fil.id);
        }
        this.viewedFile = fil;
    }

    downloadFile() {
        this.ps.downloadFile(this.viewedFile);
    }

    openDeleteFileDialog(fil: any) {
        const dialogRef = this.dialog.open(DeleteFilDialogComponent, {
            data: fil
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.removeFil(fil); };
        });
    }

    removeFil(fil: any) {
        this.ps.removeFil(fil)
            .then(response => {
                for (let i = 0; i < this.filer.length; i++) {
                    if (fil.id === this.filer[i].id) {
                        this.filer.splice(i, 1);
                    }
                }
            });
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
