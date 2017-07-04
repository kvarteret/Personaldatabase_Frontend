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
    selector: 'app-edit-gruppe-info',
    templateUrl: './edit-gruppe-info.component.html',
    styleUrls: ['./edit-gruppe-info.component.scss']
})

export class EditGruppeInfoComponent implements OnInit {
    gruppe: Gruppe;
    success: boolean;
    currentSemester: number;
    yearList: number[];
    semesterList: string[] = ['Vår', 'Høst'];
    selectedYear: number;
    selectedSemester: string;
    selectedSemesterNumber: number;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private gs: GrupperService,
    ) { }

    ngOnInit() {
        this.gs.selectedGruppe.subscribe(result => {
            this.gruppe = result;
        });
        this.gs.getCurrentSemester()
            .then(response => {
                this.currentSemester = response.json();
                this.yearList = [];
                this.buildYearList();
            });
    }

    showSuccessDialog() {
        this.snackBar.open('Gruppeinformasjonen ble oppdatert', null, {
            duration: 2000
        });
    }

    showFailDialog() {
        this.snackBar.open('Gruppeinformasjonen ble ikke oppdatert', null, {
            duration: 2000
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

    buildSemesterString() {
        let semesterNumber: number;
        if (this.selectedSemester === 'Vår') { semesterNumber = 1; } else if (this.selectedSemester === 'Høst') { semesterNumber = 2; }
        this.selectedSemesterNumber = Number.parseInt(this.selectedYear.toString() + semesterNumber.toString());
    }

    submit() {
        console.log(this.gruppe);
        if (!this.gruppe.aktiv) {
            this.buildSemesterString();
            this.gruppe.aktiv_til_og_med = this.selectedSemesterNumber;
        }
        this.gs.updateGruppeBackend(this.gruppe).then(response => {
            console.log(response);
            if (response) { this.showSuccessDialog(); } else { this.showFailDialog(); }
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
