import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { KursAddModel } from './../../../models/kurs';
import { Gruppe } from './../../../models/grupper';
import { KursService } from './../../../services/kurs.service';
import { GrupperService } from './../../../services/grupper.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { EntityNameConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-new-kurs',
    templateUrl: './new-kurs.component.html',
    styleUrls: ['./new-kurs.component.scss']
})

export class NewKursComponent implements OnInit {
    kurs = new KursAddModel();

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
                    this.back();
                }
            });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
