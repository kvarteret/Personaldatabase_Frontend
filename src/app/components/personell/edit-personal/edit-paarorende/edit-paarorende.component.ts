import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { Personal } from './../../../../models/personal';
import { Paarorende } from './../../../../models/paarorende';
import { PersonalService } from './../../../../services/personal.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-edit-paarorende',
    templateUrl: './edit-paarorende.component.html',
    styleUrls: ['./edit-paarorende.component.scss']
})
export class EditPaarorendeComponent implements OnInit {
    personal: Personal = null;
    paarorende: Paarorende = {
        navn: '',
        telefon: '',
        id_personal: null,
        id: null
    };

    constructor(
        private location: Location,
        private ps: PersonalService,
        private router: Router,
        public snackBar: SnackBarService
    ) { }

    ngOnInit() {
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;
        });

        this.ps.selectedPaarorende.subscribe(result => {
            this.paarorende = result;
        });
    }

    editPaarorende() {
        if (this.paarorende.navn && this.paarorende.telefon) {
            this.ps.updatePaarorende(this.paarorende).then(success => {
                if (success) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Contact);
                    this.back();
                } else {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Contact);
                }
            });
        } else if (!this.paarorende.navn) {
            this.snackBar.showMissingInputFeedback('Navn');
        } else {
            this.snackBar.showMissingInputFeedback('Telefonnummer');
        }
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
