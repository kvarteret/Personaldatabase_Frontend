import { Component, OnInit } from '@angular/core';
import { DateAdapter } from '@angular/material';
import { Location } from '@angular/common';
import { Personal } from './../../../models/personal';
import { Paarorende } from './../../../models/paarorende';
import { PersonalService } from './../../../services/personal.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-new-personal',
    templateUrl: './new-personal.component.html',
    styleUrls: ['./new-personal.component.scss']
})

export class NewPersonalComponent implements OnInit {
    personal = new Personal();
    gender = 'u';
    startDate: Date;

    constructor(
        private location: Location,
        private ps: PersonalService,
        private snackBar: SnackBarService,
        private dateAdapter: DateAdapter<Date>
    ) {
        this.dateAdapter.setLocale('nb-NO');
    }

    ngOnInit() {
        this.setDatePickerStart();
    }

    newPersonal(): void {
        if (!this.personal.fornavn) {
            this.snackBar.showMissingInputFeedback('Fornavn');
            return;
        }
        if (!this.personal.etternavn) {
            this.snackBar.showMissingInputFeedback('Etternavn');
            return;
        }
        if (!this.personal.telefon) {
            this.snackBar.showMissingInputFeedback('Telefon');
            return;
        }
        if (!this.personal.fodselsdato) {
            this.snackBar.showMissingInputFeedback('Fødselsdato');
            return;
        }

        this.personal.kjonn = this.gender;
        this.ps.insertPersonal(this.personal).then(success => {
            if (success) {
                this.snackBar.showAddSuccessFeedback(EntityNameConstants.Person);
                this.back();
            } else {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.Person);
            }
        });
    }

    _keyPress(event: any): void {
        const pattern = /^[0-9]*$/;
        let string;
        const inputChar = String.fromCharCode(event.charCode);
        if (this.personal.postnummerid !== null) { string = this.personal.postnummerid.toString(); } else { string = ''; }
        if (!pattern.test(inputChar)) {
            if (event.charCode === 0) {
                return;
            } else {
                event.preventDefault();
            }
        }
    }

    setDatePickerStart(): void {
        const year = new Date(Date.now()).getFullYear();
        this.startDate = new Date(year - 25, 0, 1);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
