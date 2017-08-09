import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { Kurs } from 'app/models/kurs';
import { Personal } from 'app/models/personal';
import { Gruppe } from 'app/models/grupper';
import { HistorieListItemForKurs } from 'app/models/historie';
import { PersonalService } from 'app/services/personal.service';
import { GrupperService } from 'app/services/grupper.service';
import { KursService } from 'app/services/kurs.service';
import { ScreenService } from 'app/services/screen.service';
import { AccountService } from 'app/services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { DeleteDialogComponent } from 'app/dialogs/delete-dialog/delete-dialog.component';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-kurs-view',
    templateUrl: './kurs-view.component.html',
    styleUrls: ['./kurs-view.component.scss']
})
export class KursViewComponent implements OnInit {

    kurs: Kurs = new Kurs;
    historie: HistorieListItemForKurs[] = [];
    grupper: Gruppe[] = [];
    limitedHistorie: HistorieListItemForKurs[] = [];
    limitedDisplay = true;
    expandedDisplay = false;
    disableButton = false;
    smallScreen: boolean;
    isAdmin: boolean;
    isTilskuer: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: SnackBarService,
        public dialog: MdDialog,
        private ks: KursService,
        private ps: PersonalService,
        private gs: GrupperService,
        private ss: ScreenService,
        private as: AccountService
    ) { }

    ngOnInit() {
        this.ks.checkForSelectedKurs();
        this.ks.selectedKurs.subscribe(response => {
                this.kurs = response;
                this.getGrupper(this.kurs);
            });

        this.ks.getKursHistorie(this.kurs).then(response => {
            this.historie = response.json();
            this.limitDisplay();
        });
        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
        this.isAdmin = this.as.isAdmin();
        this.isTilskuer = this.as.isTilskuer();
    }

    getGrupper(kurs: Kurs) {
        this.ks.getAssociatedGrupper(kurs)
            .then(response => {
                this.grupper = response;
            });
    }

    showGruppe(gruppe: Gruppe) {
        this.gs.selectGruppe(gruppe);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.GroupView]);
    }

    showPerson(historie: HistorieListItemForKurs) {
        this.ps.getPersonal(historie.id_personal);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);
    }

    editKursInfo() {
        this.ks.selectKurs(this.kurs);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditCourse]);
    }

    addKurshistorikk() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.AddCourseHistory]);
    }

    addKoblinger() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.GroupConnections]);
    }

    openDeleteKursDialog(historie: HistorieListItemForKurs) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: EntityNameConstants.History.toLowerCase()
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.removeKursHistorie(historie);
            };
        });
    }

    removeKursHistorie(historie: HistorieListItemForKurs) {
        this.ks.removeKursHistorie(historie.id)
            .then(response => {
                if (response) {
                    for (let i = 0; i < this.historie.length; i++) {
                        if (this.historie[i].id === historie.id) {
                            this.historie.splice(i, 1);
                        }
                    }
                    for (let i = 0; i < this.limitedHistorie.length; i++) {
                        if (this.limitedHistorie[i].id === historie.id) {
                            this.limitedHistorie.splice(i, 1);
                        }
                    }
                }
            });
    }

    openDeleteGruppekoblingDialog(gruppe: Gruppe) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: EntityNameConstants.History.toLowerCase()
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.removeGruppekobling(gruppe);
            };
        });
    }

    removeGruppekobling(gruppe: Gruppe) {
        this.gs.removeGruppeKurs(gruppe, this.kurs)
            .then(response => {
                if (response) {
                    for (let i = 0; i < this.grupper.length; i++) {
                        if (this.grupper[i].id === gruppe.id) {
                            this.grupper.splice(i, 1);
                        }
                    }
                }
            });
    }

    limitDisplay() {
        if (this.historie.length > 10) {
            this.limitedHistorie = this.historie.slice(0, 10);
            this.limitedDisplay = true;
            this.expandedDisplay = false;
        } else { this.limitedHistorie = this.historie; this.limitedDisplay = false; this.disableButton = true; }
    }

    showAll() {
        this.limitedHistorie = this.historie;
        this.expandedDisplay = true;
        this.limitedDisplay = false;
    }

    show10() {
        this.limitedHistorie = this.historie.slice(0, 10);
        this.limitedDisplay = true;
        this.expandedDisplay = false;
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}

