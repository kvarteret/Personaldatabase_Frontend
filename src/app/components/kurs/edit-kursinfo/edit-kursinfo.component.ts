import { Component, OnInit } from '@angular/core';
import { Kurs } from 'app/models/kurs';
import { Location } from '@angular/common';
import { KursService } from './../../../services/kurs.service';
import { ScreenService } from 'app/services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-edit-kursinfo',
    templateUrl: './edit-kursinfo.component.html',
    styleUrls: ['./edit-kursinfo.component.scss']
})
export class EditKursInfoComponent implements OnInit {
    kurs = new Kurs();
    smallScreen: boolean;

    constructor(
        private location: Location,
        public snackBar: SnackBarService,
        private ks: KursService,
        private ss: ScreenService
    ) { }

    ngOnInit() {
        this.ks.selectedKurs.subscribe(result => {
            this.kurs = result;
        });
        this.ss.smallScreen.subscribe(response => {
            this.smallScreen = response;
        });
    }

    submit() {
        if (!this.kurs.navn) {
            this.snackBar.showMissingInputFeedback('Navn');
            return;
        }
        this.ks.updateKurs(this.kurs).then(success => {
            if (success) {
                this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Course);
                this.back();
            } else {
                this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Course);
            }
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
