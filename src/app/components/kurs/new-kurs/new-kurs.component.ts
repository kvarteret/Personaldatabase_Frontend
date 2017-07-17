import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { KursAdd } from './../../../models/kurs';
import { Gruppe } from './../../../models/grupper';
import { KursService } from './../../../services/kurs.service';
import { GrupperService } from './../../../services/grupper.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-new-kurs',
    templateUrl: './new-kurs.component.html',
    styleUrls: ['./new-kurs.component.scss']
})

export class NewKursComponent implements OnInit {
    kurs = new KursAdd();

    constructor(
        private location: Location,
        public snackBar: SnackBarService,
        private ks: KursService
    ) { }

    ngOnInit() { }

    newKurs() {
        if (!this.kurs.navn) {
            this.snackBar.showMissingInputFeedback('Navn');
            return;
        }
        this.ks.insertKurs(this.kurs)
            .then(result => {
                if (result) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Course);
                    this.back();
                } else {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.Course);
                }
            });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
