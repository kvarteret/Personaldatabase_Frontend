import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Kurs } from 'app/models/kurs';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { KursService } from './../../../services/kurs.service';
import { ScreenService } from 'app/services/screen.service';

@Component({
    selector: 'app-edit-kursinfo',
    templateUrl: './edit-kursinfo.component.html',
    styleUrls: ['./edit-kursinfo.component.scss']
})
export class EditKursInfoComponent implements OnInit {
    kurs: Kurs;
    smallScreen: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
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

    showSuccessDialog() {
        this.snackBar.open('Kursinformasjonen ble oppdatert.', null, {
            duration: 2000
        });
    }

    showFailDialog() {
        this.snackBar.open('Kursinformasjonen ble ikke oppdatert.', null, {
            duration: 2000
        });
    }

    submit() {
        this.ks.updateKursBackend(this.kurs).then(response => {
            if (response) {
                this.showSuccessDialog();
                this.back();
            } else {
                this.showFailDialog();
            }
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
