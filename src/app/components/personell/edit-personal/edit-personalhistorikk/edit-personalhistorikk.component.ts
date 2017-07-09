import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { Observable } from 'rxjs/Observable';

import { PersonalService } from '../../../../services/personal.service';
import { GrupperService } from '../../../../services/grupper.service';
import { HistorieService } from '../../../../services/historie.service';
import { VervService } from '../../../../services/verv.service';
import { AccountService } from '../../../../services/account.service';
import { Personal } from '../../../../models/personal';
import { Gruppe } from '../../../../models/grupper';
import { Kurs } from '../../../../models/kurs';
import { AvansertSok } from '../../../../models/avansert_sok';
import { Historie } from '../../../../models/historie';
import { Verv } from '../../../../models/verv';
import { PersonalHistorikkItem } from '../../../../models/personal_historikk_item';
import { DeletePersonalDialogComponent } from './../../../../dialogs/delete-personal/delete-personal.component';

@Component({
    selector: 'app-edit-personalhistorikk',
    templateUrl: './edit-personalhistorikk.component.html',
    styleUrls: ['./edit-personalhistorikk.component.scss']
})
export class EditPersonalhistorikkComponent implements OnInit {

    selectedPersonal: Personal;
    historie: Historie;
    verv: Verv[];

    constructor(
        private location: Location,
        private router: Router,
        private ps: PersonalService,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService,
        private as: AccountService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }

    ngOnInit() {
        this.ps.CheckForSelectedPersonal();
        this.ps.selectedPersonal.subscribe(
            response => {
                this.selectedPersonal = response;
            });

        this.hs.checkForSelectedHistorie();
        this.hs.selectedHistorie.subscribe(
            response => {
                this.historie = response;
                this.vs.getAllVervForGruppe(this.historie.id_gruppe)
                    .then(subResponse => {
                        this.verv = subResponse;
                    });
            });
    }

    getAllVervForGruppe(id: number) {
        this.vs.getAllVervForGruppe(id)
            .then(response => {
                this.verv = response;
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
        const updateHistorieModel = {
            id: this.historie.id,
            id_verv: this.historie.id_verv,
            signert_kontrakt: this.historie.signert_kontrakt
        };

        console.log(JSON.stringify(updateHistorieModel));
        this.hs.updateHistorie(this.historie).then(response => {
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
