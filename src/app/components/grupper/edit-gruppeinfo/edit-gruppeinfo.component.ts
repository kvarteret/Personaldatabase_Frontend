import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { Gruppe } from './../../../models/grupper';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { ScreenService } from 'app/services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { EntityNameConstants } from 'app/constants';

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
        public snackBar: SnackBarService,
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
        if (!this.gruppe.navn) {
            this.snackBar.showMissingInputFeedback('Navn');
            return;
        }
        if (!this.gruppe.beskrivelse) {
            this.snackBar.showMissingInputFeedback('Beskrivelse');
            return;
        }
        if (!this.gruppe.aktiv) {
            this.buildSemesterString();
            this.gruppe.aktiv_til_og_med = this.selectedSemesterNumber;
        }
        this.gs.updateGruppe(this.gruppe).then(success => {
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
