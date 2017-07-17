import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { MdDialog, DateAdapter, MdTabChangeEvent, MdList } from '@angular/material';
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
import { RouteConstants, EntityNameConstants, SessionConstants } from 'app/constants';

@Component({
    selector: 'app-edit-personal',
    templateUrl: './edit-personal.component.html',
    styleUrls: ['./edit-personal.component.scss']
})

export class EditPersonalComponent implements OnInit {
    @ViewChild('fileLoader') fileLoader: ElementRef;
    @ViewChild('imgLoader') imgLoader: ElementRef;
    @ViewChild('fileList') fileList: ElementRef;
    personal: Personal;
    personalGrupper: Set<any> = new Set<any>();
    startDate: Date;
    genderCheck = false;
    profileImg = '';
    pingvinTotal = 0;
    viewedFile: any;
    gruppeHistorie: Historie[] = [];
    associatedGrupper: GruppeAssoc[] = [];
    associatedGruppeId: number;
    fileHasGroupConnection: boolean;
    personalHistorie: Historie[] = [];
    personalKurs: KursListItemForPersonal[] = [];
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
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;
            this.profileImg = '';
            this.getProfileImg();
            this.getPersonalGrupper();
            this.getPersonalHistorie();
            this.ps.paarorende.subscribe(response => {
                this.paarorende = response;
            });
            this.ps.personalKort.subscribe(response => {
                this.internkort = response;
            });

            this.getKursForPersonal(this.personal);
            this.checkForGender(this.personal);
            this.as.getAssociatedGrupper(JSON.parse(sessionStorage.getItem(SessionConstants.LoggedInUser)).id).then(subResult => {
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
        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
        this.setExistingIndex();
    }

    onLinkClick($event: MdTabChangeEvent) {
        sessionStorage.setItem(SessionConstants.TabEditPersonnel, $event.index.toString());
        if ($event.index === 3) {
            this.setPersonalGrupper();
        }
    }

    setExistingIndex() {
        const existingIndex = sessionStorage.getItem(SessionConstants.TabEditPersonnel);
        if (existingIndex != null) {
            this.tabIndex = Number.parseInt(existingIndex);
        }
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
        let fodselsdato = this.personal.fodselsdato;
        if (fodselsdato != null) {
            fodselsdato = new Date(fodselsdato);
            this.startDate = new Date(fodselsdato.getFullYear(), fodselsdato.getMonth(), fodselsdato.getDate());
        } else {
            this.startDate = new Date(new Date(Date.now()).getFullYear() - 25, 0, 1);
        }
    }

    updatePersonal() {
        if (!this.personal.fornavn) {
            this.snackBar.showMissingInputFeedback('Fornavn');
            return;
        }
        if (!this.personal.etternavn) {
            this.snackBar.showMissingInputFeedback('Etternavn');
            return;
        }
        if (!this.personal.telefon) {
            this.snackBar.showMissingInputFeedback('Telefon');
            return;
        }
        if (!this.personal.fodselsdato) {
            this.snackBar.showMissingInputFeedback('Fødselsdato');
            return;
        }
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

    onChange(event: EventTarget) {
        const eventObj: MSInputMethodContext = <MSInputMethodContext>event;
        const target: HTMLInputElement = <HTMLInputElement>eventObj.target;
        const files: FileList = target.files;
        const file = files[0];
        this.uploadImage(file);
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
                console.log('going');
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
                    }
                });
        }
    }

    getPersonalGrupper() {
        this.ps.getAllGrupper()
            .then(response => {
                this.gruppeHistorie = response;
                this.setPersonalGrupper();
            });
    }

    setPersonalGrupper() {
        this.personalGrupper.clear();
        const grupper: Gruppe[] = JSON.parse(sessionStorage.getItem(SessionConstants.AllGroups));
        this.gruppeHistorie.forEach(historie => {
            const gruppenavn = grupper.find(g => g.id === historie.id_gruppe).navn;
            this.personalGrupper.add({ id: historie.id_gruppe, navn: gruppenavn });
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
            data: 'koblingen til \'' + historie.kursnavn + '\''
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
                    this.filer.splice(this.filer.indexOf(fil), 1);
                    this.imageSource = null;
                    this.pdfSource = null;
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.File);
                } else {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.File);
                }
            });
    }

    getAllFiles(personal: Personal) {
        this.ps.getAllFilerForPersonal(personal)
            .then(response => {
                const filer = response.json();
                if (this.as.isAdmin()) {
                    this.filer = filer;
                } else {
                    this.filer = this.filterFiles(filer);
                }
            });
    }

    filterFiles(filer: PersonalFil[]): PersonalFil[] {
        const gruppeFiler = filer.filter(fil => fil.gruppekobling != null);
        gruppeFiler.forEach(fil => {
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

    setUploadGroup(gruppe: GruppeAssoc) {
        this.associatedGruppeId = gruppe.id;
    }

    removeUploadFile(file: File) {
        this.uploadFiler.splice(this.uploadFiler.indexOf(file), 1);
    }

    uploadPersonalFiles() {
        if (this.associatedGruppeId == null && this.fileHasGroupConnection) {
            this.snackBar.showCustomFeedback('Du må velge en gruppekobling for opplastingen.', 3000);
            return;
        }
        if (!this.isValidGroupAdmin(this.associatedGruppeId)) {
            this.snackBar.showCustomFeedback('Du har ikke rettighetene til å laste opp filer til denne gruppen.', 3000);
            return;
        }
        if (this.fileHasGroupConnection) {
            this.uploadFiler.forEach(file => {
                this.ps.uploadFileToGruppe(file, this.personal.id, this.associatedGruppeId)
                    .then(success => {
                        this.handleFileUploadResponse(success, file);
                    });
            });
        } else {
            this.uploadFiler.forEach(file => {
                this.ps.uploadFile(file, this.personal.id)
                    .then(success => {
                        this.handleFileUploadResponse(success, file);
                    });
            });
        }
    }

    handleFileUploadResponse(success: boolean, file: File) {
        if (success) {
            this.uploadFiler.splice(this.uploadFiler.indexOf(file), 1);
            this.getAllFiles(this.personal);
            this.snackBar.showAddSuccessFeedback(EntityNameConstants.File + '(e)');
        } else {
            this.snackBar.showAddFailureFeedback(EntityNameConstants.File + '(e)');
        }
    }

    downloadFile() {
        this.ps.downloadFile(this.viewedFile);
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
