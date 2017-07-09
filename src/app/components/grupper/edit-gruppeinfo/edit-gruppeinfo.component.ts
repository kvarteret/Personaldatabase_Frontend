import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Gruppe } from './../../../models/grupper';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { ScreenService } from 'app/services/screen.service';
import { Historie } from './../../../models/historie';
import { HistorieListItemGruppe } from './../../../models/historie_list_item_gruppe';
import { VervService } from '../../../services/verv.service';
import { Verv } from '../../../models/verv';

@Component({
    selector: 'app-edit-gruppeinfo',
    templateUrl: './edit-gruppeinfo.component.html',
    styleUrls: ['./edit-gruppeinfo.component.scss']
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
    smallScreen: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private gs: GrupperService,
        private ss: ScreenService
    ) { }

    ngOnInit() {
        this.gs.selectedGruppe.subscribe(result => {
            this.gruppe = result;
            const lastActiveSemester = this.gruppe.aktiv_til_og_med;
            if (lastActiveSemester != null) {
                this.selectedYear = Number.parseInt(lastActiveSemester.toString().substr(0, 4));
                this.selectedSemester = this.semesterList[Number.parseInt(lastActiveSemester.toString().substr(4, 1)) - 1];
            }
        });
        this.gs.getCurrentSemester()
            .then(response => {
                this.currentSemester = response.json();
                this.yearList = [];
                this.buildYearList();
            });

        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
    }

    showSuccessDialog() {
        this.snackBar.open('Gruppeinformasjonen ble oppdatert.', null, {
            duration: 2000
        });
    }

    showFailDialog() {
        this.snackBar.open('Gruppeinformasjonen ble ikke oppdatert.', null, {
            duration: 2000
        });
    }

    buildYearList() {
        const currentYear: number = Number.parseInt(this.currentSemester.toString().slice(0, 4));
        for (let i = currentYear; i >= 1990; i--) {
            this.yearList.push(i);
        }
    }

    buildSemesterString() {
        let semesterNumber: number;
        if (this.selectedSemester === 'Vår') { semesterNumber = 1; } else if (this.selectedSemester === 'Høst') { semesterNumber = 2; }
        this.selectedSemesterNumber = Number.parseInt(this.selectedYear.toString() + semesterNumber.toString());
    }

    submit() {
        if (!this.gruppe.aktiv) {
            this.buildSemesterString();
            this.gruppe.aktiv_til_og_med = this.selectedSemesterNumber;
        }
        this.gs.updateGruppeBackend(this.gruppe).then(response => {
            if (response) {
                this.showSuccessDialog();
                this.back();
            } else {
                this.showFailDialog();
            }
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
