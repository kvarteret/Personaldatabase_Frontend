import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { Verv, OutVerv } from './../../../../models/verv';
import { Gruppe } from './../../../../models/grupper';
import { GrupperService } from './../../../../services/grupper.service';
import { VervService } from './../../../../services/verv.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-new-verv',
    templateUrl: './new-verv.component.html',
    styleUrls: ['./new-verv.component.scss']
})

export class NewVervComponent implements OnInit {
    verv: Verv = new Verv();
    gruppe: Gruppe;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: SnackBarService,
        public dialog: MdDialog,
        private gs: GrupperService,
        private vs: VervService

    ) { }

    ngOnInit() {
        this.gs.checkForSelectedGruppe();
        this.gs.selectedGruppe.subscribe(response => {
            this.gruppe = response;
        });

    }

    newVerv() {
        if (this.verv.verv && this.verv.pingvinpoeng) {
            this.verv.id_gruppe = this.gruppe.id;
            this.vs.addVerv(new OutVerv(this.verv)).then(success => {
                    if (success) {
                        this.snackBar.showAddSuccessFeedback(EntityNameConstants.Position);
                        this.back();
                    } else {
                        this.snackBar.showAddFailureFeedback(EntityNameConstants.Position);
                    }
                });
        } else {
            this.snackBar.showCustomFeedback('Noe gikk galt. Pingvinpoeng må være spesifisert [tall].', 2000);
        }
    }

    back() {
        this.location.back();
    }
}
