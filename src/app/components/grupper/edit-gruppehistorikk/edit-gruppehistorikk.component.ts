import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { Gruppe } from './../../../models/grupper';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { Historie } from './../../../models/historie';
import { VervService } from '../../../services/verv.service';
import { Verv } from '../../../models/verv';
import { EntityNameConstants, SessionConstants } from 'app/constants';

@Component({
    selector: 'app-edit-gruppehistorikk',
    templateUrl: './edit-gruppehistorikk.component.html',
    styleUrls: ['./edit-gruppehistorikk.component.scss']
})

export class EditGruppeHistorikkComponent implements OnInit {
    gruppe: Gruppe;
    selectedHistorikk: any;
    vervListe: Verv[] = [];
    selectedVerv: Verv;
    success: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: SnackBarService,
        public dialog: MdDialog,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService
    ) { }

    ngOnInit() {
        this.gs.checkForSelectedGruppe();
        this.gs.selectedGruppe.subscribe(result => {
            this.gruppe = result;
            this.vs.getAllVervForGruppe(this.gruppe.id);
            this.vs.verv.subscribe(subResult => {
                this.vervListe = subResult;
                this.selectedHistorikk = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedGroupHistory));
            });
        });
    }

    submit() {
        const historie = new Historie();
        historie.id_gruppe = this.gruppe.id;
        historie.id_personal = this.selectedHistorikk.id_personal;
        historie.id_verv = this.selectedHistorikk.id_verv;

        const year = this.selectedHistorikk.semester.toString().substring(0, 4);
        const semester = this.selectedHistorikk.semester.toString().substring(5, this.selectedHistorikk.semester.toString().length);
        let semesterString;
        if (semester === 'Vår') { semesterString = '1'; } else { semesterString = '2'; }

        historie.semester = Number.parseInt(year + semesterString);
        historie.signert_kontrakt = this.selectedHistorikk.signert_kontrakt;
        historie.id = this.selectedHistorikk.id;

        this.hs.updateHistorie(historie).then(success => {
            if (success) {
                this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.History);
                this.back();
            } else {
                this.snackBar.showUpdateFailureFeedback(EntityNameConstants.History);
            }
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
