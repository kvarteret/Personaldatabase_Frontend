import { Component, OnInit } from '@angular/core';
import { MdDialog, MdTabChangeEvent } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { Gruppe } from './../../../models/grupper';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { KursService } from './../../../services/kurs.service';
import { VervService } from './../../../services/verv.service';
import { Verv } from './../../../models/verv';
import { Kurs } from './../../../models/kurs';
import { HistorieListItemGruppe } from './../../../models/historie_list_item_gruppe';
import { AccountService } from 'app/services/account.service';
import { ScreenService } from '../../../services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants, EntityNameConstants, SessionConstants } from 'app/constants';
import { DeleteDialogComponent } from 'app/dialogs/delete-dialog/delete-dialog.component';

@Component({
    selector: 'app-gruppe-view',
    templateUrl: './gruppe-view.component.html',
    styleUrls: ['./gruppe-view.component.scss']
})

export class GruppeViewComponent implements OnInit {

    gruppe: Gruppe;
    activeGroup = false;
    isValidGroupAdmin: boolean;
    gruppeHistorikk: HistorieListItemGruppe[];
    currentSemesterHistorikk: HistorieListItemGruppe[] = [];
    secondSemesterHistorikk: HistorieListItemGruppe[] = [];
    thirdSemesterHistorikk: HistorieListItemGruppe[] = [];
    currentSemester: string;
    secondSemester: string;
    thirdSemester: string;
    limitedCurrent: HistorieListItemGruppe[] = [];
    limitedSecond: HistorieListItemGruppe[] = [];
    limitedThird: HistorieListItemGruppe[] = [];
    limitCurrent: boolean;
    limitSecond: boolean;
    limitThird: boolean;
    expandedCurrent = false;
    expandedSecond = false;
    expandedThird = false;
    showEverything = false;
    smallScreen: boolean;
    loadingData = true;
    tabIndex = 0;

    vervListe: Verv[];
    displayVervListe;

    kurs: Kurs[] = [];
    selectedKurs: Kurs = null;

    constructor(
        private location: Location,
        private router: Router,
        private snackBar: SnackBarService,
        private dialog: MdDialog,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService,
        private ks: KursService,
        private as: AccountService,
        private ss: ScreenService
    ) { }

    ngOnInit() {
        this.gs.selectedGruppe.subscribe(result => {
            this.gruppe = result;
            this.gs.getGruppeHistorie(this.gruppe)
                .then(response => {
                    this.gruppeHistorikk = response.json();
                    this.gs.getCurrentSemester()
                        .then(subResponse => {
                            const semester = subResponse.json();
                            this.stringifySemester(semester);
                            this.calculatePreviousSemesters();
                            this.sortBySemester();
                            this.limitDisplay();
                            this.loadingData = false;
                        });
                });

            this.vs.getAllVervForGruppe(this.gruppe.id);
            this.vs.verv.subscribe(subResult => {
                this.vervListe = subResult;
            });

            this.gs.getAssociatedKurs(this.gruppe.id).then(response => {
                this.kurs = response.json();
            });

            if (this.gruppe.aktiv) {
                this.activeGroup = true;
            }
        });

        this.as.getAssocGrupperForCurrentUser()
            .then(response => {
                this.isValidGroupAdmin = this.as.isValidGroupAdmin(this.gruppe.id, response.json());
            });

        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
        this.setExistingIndex();
    }

    onLinkClick($event: MdTabChangeEvent) {
        sessionStorage.setItem(SessionConstants.TabGroupView, $event.index.toString());
    }

    setExistingIndex() {
        const existingIndex = sessionStorage.getItem(SessionConstants.TabGroupView);
        if (existingIndex != null) {
            this.tabIndex = Number.parseInt(existingIndex);
        }
    }

    stringifySemester(semester: number) {
        const year = semester.toString().slice(0, 4);
        const sem = semester.toString().slice(4, 5);
        let semString;
        if (sem === '1') { semString = 'Vår'; }
        if (sem === '2') { semString = 'Høst'; }

        this.currentSemester = year + ' ' + semString;
    }

    newGruppe() {
        this.gs.newGruppe(this.gruppe);
    }

    addGruppeHistorikk() {
        this.gs.selectGruppe(this.gruppe);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.AddGroupHistory]);
    }

    transferToSemester() {
        this.gs.selectGruppe(this.gruppe);
        sessionStorage.setItem(SessionConstants.SelectedTransferHistory, JSON.stringify(this.secondSemesterHistorikk));
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.SemesterTransfer]);
    }

    calculatePreviousSemesters() {
        const year = Number.parseInt(this.currentSemester.slice(0, 4));
        const semester = this.currentSemester.slice(5, this.currentSemester.length);

        let secondYear;
        let secondSemester;
        let thirdYear;
        let thirdSemester;

        if (semester === 'Vår') {
            secondYear = year - 1;
            secondSemester = 'Høst';
            thirdYear = year - 1;
            thirdSemester = 'Vår';
        } else {
            secondYear = year;
            secondSemester = 'Vår';
            thirdYear = year - 1;
            thirdSemester = 'Høst';
        }

        this.secondSemester = secondYear + ' ' + secondSemester;
        this.thirdSemester = thirdYear + ' ' + thirdSemester;
    }

    sortBySemester() {
        this.gruppeHistorikk.forEach(historie => {
            if (historie.semester === this.currentSemester) { this.currentSemesterHistorikk.push(historie); } else
                if (historie.semester === this.secondSemester) { this.secondSemesterHistorikk.push(historie); } else
                    if (historie.semester === this.thirdSemester) { this.thirdSemesterHistorikk.push(historie); }
        });
    }

    limitDisplay() {
        if (this.currentSemesterHistorikk.length > 10) {
            this.limitedCurrent = this.currentSemesterHistorikk.slice(0, 10);
            this.limitCurrent = true;
            this.expandedCurrent = false;
        } else { this.limitedCurrent = this.currentSemesterHistorikk; }
        if (this.secondSemesterHistorikk.length > 10) {
            this.limitedSecond = this.secondSemesterHistorikk.slice(0, 10);
            this.limitSecond = true;
            this.expandedSecond = false;
        } else { this.limitedSecond = this.secondSemesterHistorikk; }
        if (this.thirdSemesterHistorikk.length > 10) {
            this.limitedThird = this.thirdSemesterHistorikk.slice(0, 10);
            this.limitThird = true;
            this.expandedThird = false;
        } else { this.limitedThird = this.thirdSemesterHistorikk; }
    }

    showAll(semester: number) {
        if (semester === 1) {
            this.limitedCurrent = this.currentSemesterHistorikk;
            this.limitCurrent = false; this.expandedCurrent = true;
        } else if (semester === 2) {
            this.limitedSecond = this.secondSemesterHistorikk;
            this.limitSecond = false; this.expandedSecond = true;
        } else if (semester === 3) {
            this.limitedThird = this.thirdSemesterHistorikk;
            this.limitThird = false; this.expandedThird = true;
        }
    }

    showTen(semester: number) {
        if (semester === 1) {
            this.limitedCurrent = this.currentSemesterHistorikk.slice(0, 10);
            this.limitCurrent = true; this.expandedCurrent = false;
        } else if (semester === 2) {
            this.limitedSecond = this.secondSemesterHistorikk.slice(0, 10);
            this.limitSecond = true; this.expandedSecond = false;
        } else if (semester === 3) {
            this.limitedThird = this.thirdSemesterHistorikk.slice(0, 10);
            this.limitThird = true; this.expandedThird = false;
        }
    }

    showAllHistory() {
        this.showEverything = !this.showEverything;
    }

    editHistorie(historie: HistorieListItemGruppe) {
        if (this.isValidGroupAdmin) {
            sessionStorage.setItem(SessionConstants.SelectedGroupHistory, JSON.stringify(historie));
            this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditGroupHistory]);
        }
    }

    openRemoveHistorieDialog(historie: HistorieListItemGruppe, semester: number) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: EntityNameConstants.History.toLowerCase()
        });
        dialogRef.afterClosed().subscribe(confirmed => {
            if (confirmed) {
                this.removeHistorie(historie, semester);
            }
        });
    }

    removeHistorie(historie: HistorieListItemGruppe, semester: number) {
        this.hs.deleteHistorie(historie.id).then(success => {
            if (success) {
                this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.History);
                if (semester === 1) {
                    this.limitedCurrent.splice(this.limitedCurrent.indexOf(historie), 1);
                } else if (semester === 2) {
                    this.limitedSecond.splice(this.limitedSecond.indexOf(historie), 1);
                } else if (semester === 3) {
                    this.limitedThird.splice(this.limitedThird.indexOf(historie), 1);
                }
                this.gruppeHistorikk.splice(this.gruppeHistorikk.indexOf(historie), 1);
            } else {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.History);
            }
        });
    }

    editGruppeInfo() {
        this.gs.selectGruppe(this.gruppe);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditGroup]);
    }

    editGruppeVerv(verv: Verv) {
        if (verv.editable === undefined || verv.editable === false) { verv.editable = true; } else { verv.editable = false; }
    }

    submit(verv: Verv) {
        this.vs.updateVerv(verv)
            .then(result => {
                verv.editable = false;
                if (result) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Position);
                } else {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Position);
                }
            });
    }

    newVerv() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewPosition]);
    }

    editVerv(verv: Verv) {
        if (this.isValidGroupAdmin) {
            this.vs.selectVerv(verv);
            this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPosition]);
        }
    }

    openRemoveGruppeVervDialog(verv: Verv) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: verv.verv
        });
        dialogRef.afterClosed().subscribe(confirmed => {
            if (confirmed) {
                this.removeGruppeVerv(verv);
            }
        });
    }

    removeGruppeVerv(verv: Verv) {
        this.vs.deleteVerv(verv).then(success => {
            if (success) {
                this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Position);
            } else {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Position);
            }
        });
    }

    visitKurs(kurs: Kurs) {
        this.ks.selectKurs(kurs);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.CourseView]);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
