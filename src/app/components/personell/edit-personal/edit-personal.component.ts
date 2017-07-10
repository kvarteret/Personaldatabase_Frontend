import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { MdDialog, DateAdapter } from '@angular/material';
import { Personal } from './../../../models/personal';
import { Paarorende } from './../../../models/paarorende';
import { KursListItemForPersonal } from '../../../models/kurs';
import { PersonalService } from './../../../services/personal.service';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { KursService } from '../../../services/kurs.service';
import { AccountService } from './../../../services/account.service';
import { ScreenService } from './../../../services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { Historie } from './../../../models/historie';
import { Gruppe, GruppeAssoc } from 'app/models/grupper';
import { PersonalKort } from 'app/models/personal_kort';
import { PersonalFil } from 'app/models/personal_fil';
import { DeleteDialogComponent } from 'app/dialogs/delete-dialog/delete-dialog.component';
import { SecurePipe } from 'app/pipes/secure-pipe';
import { SafeUrl } from '@angular/platform-browser/platform-browser';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-edit-personal',
    templateUrl: './edit-personal.component.html',
    styleUrls: ['./edit-personal.component.scss']
})

export class EditPersonalComponent implements OnInit {
    @ViewChild('fileLoader') fileLoader: ElementRef;
    @ViewChild('imgLoader') imgLoader: ElementRef;
    personal: Personal;
    startDate: Date;
    genderCheck = false;
    profileImg = '';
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
        private snackBar: SnackBarService,
        private dialog: MdDialog,
        private dateAdapter: DateAdapter<Date>
    ) {
        this.dateAdapter.setLocale('nb-NO');
    }

    ngOnInit() {
        this.ps.CheckForSelectedPersonal();
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;
            this.getProfileImg();
            this.getPersonalGrupper();
            this.getPersonalHistorie();
            this.getKursForPersonal(this.personal);
            this.checkForGender(this.personal);
            this.getAllFiles(this.personal);
            this.setDatePickerStart();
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

    openDeletePaarorendeDialog(paarorende: Paarorende) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: paarorende.navn
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.ps.deletePaarorende(paarorende).then(success => {
                    if (success) {
                        this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Contact);
                    } else {
                        this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Contact);
                    }
                });
            };
        });
    }

    setDatePickerStart() {
        const fodselsdato = this.personal.fodselsdato;
        if (fodselsdato != null) {
            this.startDate = new Date(fodselsdato.getFullYear(), fodselsdato.getMonth(), fodselsdato.getDate());
        } else {
            this.startDate = new Date(new Date(Date.now()).getFullYear() - 25, 0, 1);
        }
    }

    updatePersonal() {
        this.ps.updatePersonal(this.personal).then(success => {
            if (success) {
                this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Person);
            } else {
                this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Person);
            }
        });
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

    openDeleteInternkortDialog(internkort: PersonalKort) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: 'kort ' + internkort.kortnummer
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.ps.deleteInternkort(internkort).then(success => {
                    if (success) {
                        this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.InternalCard);
                    } else {
                        this.snackBar.showDeleteFailureFeedback(EntityNameConstants.InternalCard);
                    }
                });
            };
        });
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
            .then(success => {
                if (success) {
                    this.profileImg = '';
                    this.getProfileImg();
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.File);
                } else {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.File);
                }
            })
            .catch(
            error => {
                this.profileImg = '';
                this.getProfileImg();
            });
    }

    getProfileImg() {
        console.log('What: ' + this.profileImg);
        if (this.profileImg === '') {
            this.ps.getProfileImg(this.personal, false).then(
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
                    } else {
                        console.log('Profile image was null.');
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

    openDeleteKursHistorieDialog(historie: KursListItemForPersonal) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: historie.kursnavn
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.removeKursHistorie(historie);
            };
        });
    }

    removeKursHistorie(historie: KursListItemForPersonal) {
        this.ks.removeKursHistorie(historie.id).then(success => {
            if (success) {
                this.personalKurs.splice(this.personalKurs.indexOf(historie), 1);
                this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.History);
            } else {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.History);
            }
        });
    }

    openDeleteGruppeHistorieDialog(historie: Historie) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: EntityNameConstants.History.toLowerCase()
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.removePersonalHistorie(historie);
            };
        });
    }

    removePersonalHistorie(historie: Historie) {
        this.hs.deleteHistorie(historie.id).then(success => {
            if (success) {
                this.personalHistorie.splice(this.personalHistorie.indexOf(historie), 1);
                this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.History);
            } else {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.History);
            }
        });
    }

    openDeleteFileDialog(fil: PersonalFil) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: fil.filename
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.removeFil(fil);
            };
        });
    }

    removeFil(fil: PersonalFil) {
        this.ps.removeFil(fil)
            .then(success => {
                if (success) {
                    this.filer.splice(this.filer.indexOf(fil));
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.File);
                } else {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.File);
                }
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

    downloadFile() {
        this.ps.downloadFile(this.viewedFile);
    }

    uploadFile(img) {
        this.ps.uploadFile(img, this.personal)
            .then(response => {
                this.getAllFiles(this.personal);
            });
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
        this.hs.getAllPersonalKurs(this.personal).then(response => {
                this.personalKurs = response.json();
            });
    }

    navigateToKurs(kurs: KursListItemForPersonal) {
        this.ks.getKurs(kurs.kursId)
            .then(response => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.CourseView]);
            });
    }

    clickImgLoader() {
        this.imgLoader.nativeElement.click();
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
        if (fil.filetype.toLowerCase() === 'pdf') {
            this.imageSource = null;
            this.pdfSource = this.ps.previewPdf(fil.id);
        }
        if (fil.filetype.toLowerCase() === 'jpg' || fil.filetype === 'jpeg' || fil.filetype === 'png') {
            this.pdfSource = null;
            this.imageSource = this.ps.previewImage(fil.id);
        }
        this.viewedFile = fil;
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
