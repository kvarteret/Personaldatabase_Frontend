import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog, MdDatepicker } from '@angular/material';
import { DeleteKursDialogComponent } from './../../../dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialogComponent } from './../../../dialogs/delete-paarorende/delete-paarorende.component';
import { Personal } from './../../../models/personal';
import { Paarorende } from './../../../models/paarorende';
import { PersonalService } from './../../../services/personal.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-new-personal',
    templateUrl: './new-personal.component.html',
    styleUrls: ['./new-personal.component.scss']
})

export class NewPersonalComponent implements OnInit {
    personal: Personal;
    gender = 'u';

    constructor(
        private location: Location,
        private ps: PersonalService,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog
    ) { }

    ngOnInit() {
        this.personal = new Personal();
    }

    newPersonal() {
        this.personal.kjonn = this.gender;
        const result = this.ps.newPersonal(this.personal)
            .then(response => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);

            });
        const snackBarRef = this.snackBar.open('Personalia til ' + this.personal.fornavn + ' ' + this.personal.etternavn + ' ble lagret.');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);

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

