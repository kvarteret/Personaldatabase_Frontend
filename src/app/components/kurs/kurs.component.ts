import { Component, OnInit } from '@angular/core';
import { MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { DeleteKursDialogComponent } from './../../dialogs/delete-kurs/delete-kurs.component';
import { Kurs } from './../../models/kurs';
import { KursService } from './../../services/kurs.service';
import { AccountService } from 'app/services/account.service';
import { ScreenService } from 'app/services/screen.service';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-kurs',
    templateUrl: './kurs.component.html',
    styleUrls: ['./kurs.component.scss']
})
export class KursComponent implements OnInit {
    kurs: Kurs[] = [];
    isAdmin: boolean;
    smallScreen: boolean;
    constructor(
        private location: Location,
        public dialog: MdDialog,
        public snackBar: MdSnackBar,
        private router: Router,
        private ks: KursService,
        private as: AccountService,
        private ss: ScreenService
    ) { }

    ngOnInit() {
        this.ks.getAllKurs();
        this.ks.kurs.subscribe(result => {
            this.kurs = result;
        });
        this.isAdmin = this.as.isAdmin();
        this.ss.smallScreen.subscribe( response => {
            this.smallScreen = response;
        });
    }

    newKurs() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewCourse]);
    }

    editKurs(kurs: Kurs) {
        this.ks.selectKurs(kurs);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.CourseView]);
    }

    removeKurs(kurs: Kurs) {
        this.ks.removeKurs(kurs)
            .then(response => {
                this.snackBar.open('Kurset ble fjernet.', null, {
                    duration: 2000
                });
            });
    }

    openDeleteCourseDialog(kurs: Kurs) {
        const dialogRef = this.dialog.open(DeleteKursDialogComponent, {
            data: kurs
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.removeKurs(kurs);
            };
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
