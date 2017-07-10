import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { Location } from '@angular/common';

import { PersonalService } from '../../../../services/personal.service';
import { GrupperService } from '../../../../services/grupper.service';
import { HistorieService } from '../../../../services/historie.service';
import { VervService } from '../../../../services/verv.service';
import { AccountService } from '../../../../services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { Personal } from '../../../../models/personal';
import { Historie } from '../../../../models/historie';
import { Verv } from '../../../../models/verv';
import { EntityNameConstants } from 'app/constants';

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
        private ps: PersonalService,
        private hs: HistorieService,
        private vs: VervService,
        private snackBar: SnackBarService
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

    submit() {
        const updateHistorieModel = {
            id: this.historie.id,
            id_verv: this.historie.id_verv,
            signert_kontrakt: this.historie.signert_kontrakt
        };

        this.hs.updateHistorie(this.historie).then(success => {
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
