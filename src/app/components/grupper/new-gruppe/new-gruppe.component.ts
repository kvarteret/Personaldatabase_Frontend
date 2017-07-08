import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Gruppe } from './../../../models/grupper';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { GrupperService } from './../../../services/grupper.service';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-new-gruppe',
    templateUrl: './new-gruppe.component.html',
    styleUrls: ['./new-gruppe.component.scss']
})

export class NewGruppeComponent implements OnInit {
    gruppe: Gruppe = new Gruppe;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private gs: GrupperService

    ) { }

    ngOnInit() {
    }

    newGruppe() {
        this.gs.newGruppe(this.gruppe)
            .then(response => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.GroupView]);
            });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
