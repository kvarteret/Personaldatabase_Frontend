import { Component, OnInit } from '@angular/core';
import { PersonalService } from './../../../../services/personal.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { Personal } from './../../../../models/personal';
import { PersonalKort } from './../../../../models/personal_kort';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-new-internkort',
    templateUrl: './new-internkort.component.html',
    styleUrls: ['./new-internkort.component.scss']
})
export class NewInternkortComponent implements OnInit {
    personal: Personal;
    internkort: PersonalKort = new PersonalKort;
    gender = 'u';

    constructor(
        private location: Location,
        private ps: PersonalService,
        private router: Router,
        public snackBar: SnackBarService
    ) { }

    ngOnInit() {
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;
        });
    }

    newInternkort() {
        const internkort = this.internkort;
        internkort.id_personal = this.personal.id;
        delete internkort.id;
        delete internkort.opprettet;
        this.ps.addInternkort(this.internkort).then(success => {
            if (success) {
                this.snackBar.showAddSuccessFeedback(EntityNameConstants.InternalCard);
                this.back();
            } else {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.InternalCard);
            }
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
