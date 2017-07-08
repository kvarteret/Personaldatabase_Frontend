import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Gruppe } from './../../../models/grupper';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { Historie } from './../../../models/historie';
import { HistorieListItemGruppe } from './../../../models/historie_list_item_gruppe';
import { VervService } from '../../../services/verv.service';
import { Verv } from '../../../models/verv';

@Component({
    selector: 'app-edit-gruppehistorikk',
    templateUrl: './edit-gruppehistorikk.component.html',
    styleUrls: ['./edit-gruppehistorikk.component.scss']
})

export class EditGruppeHistorikkComponent implements OnInit {
    gruppe: Gruppe;
    selectedHistorikk: Historie;
    vervListe: Verv[] = [];
    selectedVerv: Verv;
    success: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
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
                this.selectedHistorikk = JSON.parse(sessionStorage.getItem('selectedHistorie'));
            });
        });
    }

    showSuccessDialog() {
        this.snackBar.open('Historikken ble oppdatert.', null, {
            duration: 2000
        });
    }

    showFailDialog() {
        this.snackBar.open('Historikken ble ikke oppdatert.', null, {
            duration: 2000
        });
    }

    submit() {
        const historie = new Historie();
        historie.id_gruppe = this.gruppe.id;
        historie.id_personal = this.selectedHistorikk.id_personal;
        historie.id_verv = this.selectedHistorikk.id_verv;
        const year = this.selectedHistorikk.semester.toString().substring(0, 4);
        const semester = this.selectedHistorikk.semester.toString().substring(5, this.selectedHistorikk.semester.toString().length);
        console.log(semester);
        let semesterString;
        if (semester === 'Vår') { semesterString = '1'; } else { semesterString = '2'; }
        console.log(semesterString);
        historie.semester = Number.parseInt(year + semesterString);
        historie.signert_kontrakt = this.selectedHistorikk.signert_kontrakt;
        historie.id = this.selectedHistorikk.id;
        console.log(historie);
        this.hs.updateHistorie(historie).then(response => {
            console.log(response);
            if (response) { this.showSuccessDialog(); } else { this.showFailDialog(); }
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
