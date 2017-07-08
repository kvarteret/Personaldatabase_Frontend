import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { Gruppe } from './../../../models/grupper';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { HistorieListItemGruppe } from './../../../models/historie_list_item_gruppe';
import { Historie } from '../../../models/historie';
import { VervService } from '../../../services/verv.service';
import { Verv } from '../../../models/verv';
import { ScreenService } from '../../../services/screen.service';

@Component({
    selector: 'app-semester-transfer',
    templateUrl: './semester-transfer.component.html',
    styleUrls: ['./semester-transfer.component.scss']
})
export class SemesterTransferComponent implements OnInit {
    gruppe: Gruppe;
    gruppePersonell: HistorieListItemGruppe[] = [];
    toSemesterNumber: number;
    vervListe: Verv[];
    newHistorikk: HistorieListItemGruppe[];
    sendHistorikk: Historie[];
    currentSemester: number;
    semesterString: string;
    smallScreen: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService,
        private ss: ScreenService
    ) { }

    ngOnInit() {
        this.gruppePersonell = JSON.parse(sessionStorage.getItem('transferHistorikk'));
        this.gs.selectedGruppe.subscribe(result => {
            this.gruppe = result;
        });

        this.vs.getAllVervForGruppe(this.gruppe.id);
        this.vs.verv.subscribe(result => {
            this.vervListe = result;
        });

        this.gs.getCurrentSemester()
            .then(response => {
                this.currentSemester = response.json();
                const semesterValue = this.currentSemester.toString().charAt(4);
                const year = this.currentSemester.toString().substr(0, 4);
                if (semesterValue === '1') {
                    this.semesterString = year + ' Høst';
                }
                if (semesterValue === '2') {
                    this.semesterString = year + ' Vår';
                }
            });

        this.newHistorikk = [];
        this.sendHistorikk = [];
        this.newHistorieList();
        this.ss.smallScreen.subscribe( response => {
            this.smallScreen = response;
        });

    }

    newHistorieList() {
        this.gruppePersonell.forEach(historie => {
            const newHistorie = new HistorieListItemGruppe();
            newHistorie.id = historie.id;
            newHistorie.id_personal = historie.id_personal;
            newHistorie.id_verv = historie.id_verv;
            newHistorie.signert_kontrakt = false;
            newHistorie.personnavn = historie.personnavn;
            newHistorie.telefon = historie.telefon;
            this.newHistorikk.push(newHistorie);
        });
    }

    transfer() {
        this.newHistorikk.forEach(historikk => {
            if (historikk.id_verv != null) {
                const historie = new Historie();
                historie.id = historikk.id;
                historie.id_personal = historikk.id_personal;
                historie.id_gruppe = this.gruppe.id;
                historie.id_verv = historikk.id_verv;
                historie.semester = this.currentSemester;
                historie.signert_kontrakt = historikk.signert_kontrakt;
                this.sendHistorikk.push(historie);
            }
        });

        this.hs.insertHistorier(this.sendHistorikk).then(response => {
            if (response) {
                this.showSuccessDialog();
                this.location.back();
            } else {
                this.showFailDialog();
            }
        });
    }

    showSuccessDialog() {
        this.snackBar.open('Historikken ble lagt til.', null, {
            duration: 2000
        });
    }

    showFailDialog() {
        this.snackBar.open('Historikken ble ikke lagt til.', null, {
            duration: 2000
        });
    }

    splicefromNewHistorikk(historie) {
        const index = this.newHistorikk.findIndex(x => x.id === historie.id);
        this.newHistorikk.splice(index, 1);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
