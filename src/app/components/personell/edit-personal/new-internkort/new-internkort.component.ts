import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { PersonalService } from './../../../../services/personal.service';
import { Personal } from './../../../../models/personal';
import { PersonalKort } from './../../../../models/personal_kort';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-new-internkort',
    templateUrl: './new-internkort.component.html',
    styleUrls: ['./new-internkort.component.scss']
})

export class NewInternkortComponent implements OnInit {
    personal: Personal;
    internkort: PersonalKort = new PersonalKort;
    gender = 'u';

    constructor(
        private location: Location,
        private ps: PersonalService,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog
    ) { }

    ngOnInit() {
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;
        });
    }

    newInternkort() {
        const internkort = this.internkort;
        internkort.id_personal = this.personal.id;
        delete internkort.id;
        delete internkort.opprettet;
        const result = this.ps.addInternkort(this.internkort)
            .then(response => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);

            });
        const snackBarRef = this.snackBar.open('Internkort ' + internkort.kortnummer + ' ble lagret.');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);

    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
