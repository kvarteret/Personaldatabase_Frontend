import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../services/grupper.service';

@Component({
    selector: 'app-new-gruppe',
    templateUrl: './new-gruppe.component.html',
    styleUrls: ['./new-gruppe.component.scss']
})

export class NewGruppeComponent implements OnInit {
    gruppe: Grupper = new Grupper;

    constructor(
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
                this.router.navigate(['frame/gruppe-view']);
            });
    }



    // NAVIGATION
    back() {
        this.router.navigate(['frame/groups']);
    }
}
