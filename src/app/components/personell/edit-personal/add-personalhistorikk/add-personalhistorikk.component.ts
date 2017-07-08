import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { PersonalService } from '../../../../services/personal.service';
import { GrupperService } from '../../../../services/grupper.service';
import { HistorieService } from '../../../../services/historie.service';
import { VervService } from '../../../../services/verv.service';
import { Observable } from 'rxjs/Observable';
import { Personal } from '../../../../models/personal';
import { Gruppe } from '../../../../models/grupper';
import { Kurs } from '../../../../models/kurs';
import { AvansertSok } from '../../../../models/avansert_sok';
import { Historie } from '../../../../models/historie';
import { Verv } from '../../../../models/verv';
import { PersonalHistorikkItem } from '../../../../models/personal_historikk_item';
import { DeletePersonalDialogComponent } from './../../../../dialogs/delete-personal/delete-personal.component';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-add-personalhistorikk',
    templateUrl: './add-personalhistorikk.component.html',
    styleUrls: ['./add-personalhistorikk.component.scss']
})
export class AddPersonalhistorikkComponent implements OnInit {

    selectedGruppe: Gruppe;
    selectedPersonal: Personal;
    kurs: Kurs[];
    searchPersonell: Personal[] = [];
    searchPersonellSubset: Personal[] = [];
    selectedPersonellList: Personal[] = [];
    personal_historikk_list: PersonalHistorikkItem[] = [];
    disableButton = false;
    filter = false;
    historieListe: Historie[] = [];
    selectedHistorie: Historie = null;
    vervListe: Verv[] = [];
    grupper: Gruppe[] = [];
    selectedSemester: string;
    selectedVerv: Verv;
    signertKontrakt = false;
    currentSemester: number;
    yearList: number[];
    selectedYear: number;
    semesterList: string[] = ['Vår', 'Høst'];

    constructor(
        private location: Location,
        private router: Router,
        private ps: PersonalService,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }

    ngOnInit() {

        this.ps.CheckForSelectedPersonal();
        this.gs.checkForSelectedGruppe();
        this.gs.grupper.subscribe(
            result => {
                this.grupper = result;
            }
        );

        this.ps.selectedPersonal.subscribe(
            result => {
                this.selectedPersonal = result;
            }
        );

        this.gs.getCurrentSemester()
            .then(response => {
                this.currentSemester = response.json();
                this.yearList = [];
                this.buildYearList();
            });
    }

    selectGruppe(gruppe: Gruppe) {
        this.selectedGruppe = gruppe;
        this.vervListe = [];
        this.selectedVerv = null;
        this.vs.getAllVervForGruppe(gruppe.id)
            .then(response => {
                this.vs.verv.subscribe(subResponse => {
                    this.vervListe = subResponse;
                });
            });
    }

    selectVerv(verv: Verv) {
        this.selectedVerv = verv;
    }

    toggleSignert() {
        this.signertKontrakt = !this.signertKontrakt;
    }

    addPersonalHistorie() {
        let semesterNumber;
        if (this.selectedSemester === 'Vår') {
            semesterNumber = 1;
        } else {
            semesterNumber = 2;
        }

        const semester = this.selectedYear * 10 + semesterNumber;
        const obj = {
            id_personal: this.selectedPersonal.id,
            id_gruppe: this.selectedGruppe.id,
            id_verv: this.selectedVerv.id,
            semester: semester,
            signert_kontrakt: this.signertKontrakt
        };

        this.hs.addPersonalHistorie(obj)
            .then(response => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);
                this.snackBar.open('Personalhistorie ble lagt til.', null, {
                    duration: 2000
                });
            });
    }

    buildYearList() {
        const currentYear: number = Number.parseInt(this.currentSemester.toString().slice(0, 4));
        console.log(currentYear);
        for (let i = currentYear; i >= 1990; i--) {
            this.yearList.push(i);
        }
        console.log(this.yearList);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
