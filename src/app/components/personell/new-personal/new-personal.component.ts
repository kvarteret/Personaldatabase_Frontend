import { Component, OnInit } from '@angular/core';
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

    constructor(
        private location: Location,
        private ps: PersonalService,
        public snackBar: SnackBarService
    ) { }

    ngOnInit() { }

    newPersonal() {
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

    _keyPress(event: any) {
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

    // NAVIGATION
    back() {
        this.location.back();
    }
}

