import { Component, OnInit } from '@angular/core';
import { Gruppe } from './../../../models/grupper';
import { Location } from '@angular/common';
import { GrupperService } from './../../../services/grupper.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-new-gruppe',
    templateUrl: './new-gruppe.component.html',
    styleUrls: ['./new-gruppe.component.scss']
})

export class NewGruppeComponent implements OnInit {
    gruppe = new Gruppe();

    constructor(
        private location: Location,
        public snackBar: SnackBarService,
        private gs: GrupperService
    ) { }

    ngOnInit() { }

    newGruppe() {
        if (!this.gruppe.navn) {
            this.snackBar.showMissingInputFeedback('Navn');
            return;
        }
        if (!this.gruppe.beskrivelse) {
            this.snackBar.showMissingInputFeedback('Beskrivelse');
            return;
        }
        this.gs.newGruppe(this.gruppe).then(success => {
            if (success) {
                this.snackBar.showAddSuccessFeedback(EntityNameConstants.Group);
                this.back();
            }
        })
            .catch(() => {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.Group);
            });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
