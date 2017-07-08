import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { MdSnackBar } from '@angular/material';
import { Personal } from './../../../../models/personal';
import { Paarorende } from './../../../../models/paarorende';
import { PersonalService } from './../../../../services/personal.service';
import { RouteConstants } from 'app/constants';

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
        private router: Router,
        public snackBar: MdSnackBar
    ) { }

    ngOnInit() {
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;

            console.log(this.personal);
        });
    }

    // createNewPaarorende() {
    //     delete this.paarorende.id;
    //     this.paarorende.id_personal = this.personal.id;
    //     if (this.paarorende.navn && this.paarorende.telefon) {
    //         this.ps.addPaarorende(this.paarorende);
    //         this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditContact]);
    //         const snackBarRef = this.snackBar.open(this.paarorende.navn + ' ble lagt til som kontakt.');
    //         setTimeout(function () {
    //             snackBarRef.dismiss();
    //         }, 2000);
    //     } else {
    //         if (!this.paarorende.navn) {
    //             const snackBarRef = this.snackBar.open('Feltet "Navn" er ikke fylt ut.');
    //             setTimeout(function () {
    //                 snackBarRef.dismiss();
    //             }, 2000);
    //         } else {
    //             const snackBarRef = this.snackBar.open('Feltet "Telefonnummer" er ikke fylt ut.');
    //             setTimeout(function () {
    //                 snackBarRef.dismiss();
    //             }, 2000);
    //         }

    //     }
    // }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
