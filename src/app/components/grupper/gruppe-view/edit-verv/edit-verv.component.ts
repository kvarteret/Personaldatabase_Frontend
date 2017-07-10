import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { Verv } from './../../../../models/verv';
import { Gruppe } from './../../../../models/grupper';
import { GrupperService } from './../../../../services/grupper.service';
import { VervService } from './../../../../services/verv.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants, EntityNameConstants } from 'app/constants';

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
        this.vs.checkForSelectedVerv();
        this.vs.selectedVerv.subscribe(response => {
            this.verv = response;
        });

    }

    updateVerv() {
        if (this.verv.verv !== '' && this.verv.pingvinpoeng !== null) {
            this.vs.updateVerv(this.verv).then(success => {
                if (success) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Position);
                    this.back();
                } else {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Position);
                }
            });
        } else {
            this.snackBar.showCustomFeedback('Noe gikk galt. Pingvinpoeng må være spesifisert [tall].', 2000);
        }
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
