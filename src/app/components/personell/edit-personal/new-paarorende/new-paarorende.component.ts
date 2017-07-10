import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { Personal } from './../../../../models/personal';
import { Paarorende } from './../../../../models/paarorende';
import { PersonalService } from './../../../../services/personal.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-new-paarorende',
    templateUrl: './new-paarorende.component.html',
    styleUrls: ['./new-paarorende.component.scss']
})

export class NewPaarorendeComponent implements OnInit {
    personal: Personal = new Personal();
    paarorende: Paarorende = {
        id_personal: null,
        navn: '',
        telefon: '',
        id: null
    };

    constructor(
        private location: Location,
        private ps: PersonalService,
        public snackBar: SnackBarService
    ) { }

    ngOnInit() {
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;

            console.log(this.personal);
        });
    }

    createNewPaarorende() {
        delete this.paarorende.id;
        this.paarorende.id_personal = this.personal.id;
        if (this.paarorende.navn && this.paarorende.telefon) {
            this.ps.addPaarorende(this.paarorende).then(success => {
                if (success) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Contact);
                    this.back();
                } else {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.Contact);
                }
            });
        } else {
            if (!this.paarorende.navn) {
                this.snackBar.showMissingInputFeedback('Navn');
            } else {
                this.snackBar.showMissingInputFeedback('Telefonnummer');
            }
        }
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
