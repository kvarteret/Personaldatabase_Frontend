import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { DeleteDialogComponent } from './../../dialogs/delete-dialog/delete-dialog.component';
import { Kurs } from './../../models/kurs';
import { KursService } from './../../services/kurs.service';
import { AccountService } from 'app/services/account.service';
import { ScreenService } from 'app/services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    moduleId: module.id,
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
        public dialog: MatDialog,
        public snackBar: SnackBarService,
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

    openDeleteCourseDialog(kurs: Kurs) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: kurs.navn
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.ks.removeKurs(kurs.id);
            };
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
