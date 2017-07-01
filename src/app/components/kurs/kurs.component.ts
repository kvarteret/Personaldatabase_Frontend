import { Component, OnInit } from '@angular/core';
import { MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';

import { DeleteKursDialogComponent } from './../../dialogs/delete-kurs/delete-kurs.component';
import { KursService } from './../../services/kurs.service';
import { Kurs } from './../../models/kurs';

@Component({
    selector: 'app-kurs',
    templateUrl: './kurs.component.html',
    styleUrls: ['./kurs.component.scss']
})
export class KursComponent implements OnInit {
    kurs: Kurs[] = [];
    selectedKurs: Kurs = null;

    constructor(
        public dialog: MdDialog,
        public snackBar: MdSnackBar,
        private router: Router,
        private ks: KursService
    ) { }

    ngOnInit() {
        this.ks.getAllKurs();
        this.ks.kurs.subscribe(result => {
            this.kurs = result;
        });
    }

    newKurs() {
        this.router.navigate(['/frame/new-course']);
    }

    editKurs(kurs: Kurs) {
        this.ks.selectKurs(kurs);
        this.router.navigate(['frame/edit-course']);
    }

    removeKurs(kurs: Kurs) {
        this.ks.removeKurs(kurs)
            .then(response => {
                this.snackBar.open('Kurset er blitt slettet.', null, {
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
        this.router.navigate(['frame/hjem']);
    }
}
