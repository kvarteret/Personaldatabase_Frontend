import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { MdSnackBar } from '@angular/material';

import { Personal } from './../../../../models/personal';
import { Paarorende } from './../../../../models/paarorende';
import { PersonalService } from './../../../../services/personal.service';
import { RouteConstants } from 'app/constants';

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
        public snackBar: MdSnackBar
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
            this.ps.editPaarorende(this.paarorende);
            this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditPerson]);
            const snackBarRef = this.snackBar.open(this.paarorende.navn + ' ble oppdatert.');
            setTimeout(function () {
                snackBarRef.dismiss();
            }, 2000);
        } else if (!this.paarorende.navn) {
            const snackBarRef = this.snackBar.open('Feltet "Navn" er ikke fylt ut.');
            setTimeout(function () {
                snackBarRef.dismiss();
            }, 2000);
        } else {
            const snackBarRef = this.snackBar.open('Feltet "Telefonnummer" er ikke fylt ut.');
            setTimeout(function () {
                snackBarRef.dismiss();
            }, 2000);
        }
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
