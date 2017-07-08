import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { Verv } from './../../../../models/verv';
import { Gruppe } from './../../../../models/grupper';
import { GrupperService } from './../../../../services/grupper.service';
import { VervService } from './../../../../services/verv.service';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-edit-verv',
    templateUrl: './edit-verv.component.html',
    styleUrls: ['./edit-verv.component.scss']
})

export class EditVervComponent implements OnInit {
    verv: Verv = new Verv;
    gruppe: Gruppe;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private gs: GrupperService,
        private vs: VervService

    ) { }

    ngOnInit() {
        this.gs.checkForSelectedGruppe();
        this.gs.selectedGruppe.subscribe(response => {
            this.gruppe = response;
        });
        this.vs.checkForSelectedVerv();
        this.vs.selectedVerv.subscribe(response => {
            console.log(response);
            this.verv = response;
        });

    }

    updateVerv() {
        console.log(this.verv);
        if (this.verv.verv !== '' && this.verv.pingvinpoeng !== null) {
            this.vs.updateVerv(this.verv)
                .then(
                response => {
                    this.snackBar.open('Vervet ble oppdatert.', null, {
                        duration: 2000
                    });
                    this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.GroupView]);
                });
        } else {
            this.snackBar.open('Noe gikk galt. Pingvinpoeng må være spesifisert [tall].', null, {
                duration: 2000
            });
        }

    }

    back() {
        this.location.back();
    }
}
