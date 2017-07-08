import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { KursAdd } from './../../../models/kurs';
import { Gruppe } from './../../../models/grupper';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { KursService } from './../../../services/kurs.service';
import { GrupperService } from './../../../services/grupper.service';
import { RouteConstants } from 'app/constants';


@Component({
    selector: 'app-new-kurs',
    templateUrl: './new-kurs.component.html',
    styleUrls: ['./new-kurs.component.scss']
})

export class NewKursComponent implements OnInit {
    kurs: KursAdd = new KursAdd;
    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private ks: KursService,
        private gs: GrupperService

    ) { }

    ngOnInit() {
    }


    newKurs() {
        this.ks.newKurs(this.kurs)
            .then(result => {
                this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.CourseView]);
            });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }

}
