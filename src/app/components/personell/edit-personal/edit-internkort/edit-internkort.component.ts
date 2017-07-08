import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { PersonalService } from './../../../../services/personal.service';
import { Personal } from './../../../../models/personal';
import { PersonalKort } from './../../../../models/personal_kort';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-edit-internkort',
    templateUrl: './edit-internkort.component.html',
    styleUrls: ['./edit-internkort.component.scss']
})
export class EditInternkortComponent implements OnInit {
    personal: Personal;
    internkort;

    constructor(
        private location: Location,
        private ps: PersonalService,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog
    ) { }

    ngOnInit() {
        this.ps.CheckForSelectedPersonal();
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;
        });
        this.ps.checkForSelectedInternkort();
        this.ps.selectedInternkort.subscribe(result => {
            this.internkort = result;
        });
    }

    newInternkort() {
        delete this.internkort.id;
        delete this.internkort.opprettet;
        const result = this.ps.updateInternkort(this.internkort)
            .then(response => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);
            });
        const snackBarRef = this.snackBar.open('Personalia til ' + this.personal.fornavn + ' ' + this.personal.etternavn + ' ble lagret.');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }

}
