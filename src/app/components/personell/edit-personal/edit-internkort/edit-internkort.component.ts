import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { PersonalService } from './../../../../services/personal.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { Personal } from './../../../../models/personal';
import { PersonalKort } from './../../../../models/personal_kort';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-edit-internkort',
    templateUrl: './edit-internkort.component.html',
    styleUrls: ['./edit-internkort.component.scss']
})
export class EditInternkortComponent implements OnInit {
    personal: Personal;
    internkort;

    constructor(
        private location: Location,
        private ps: PersonalService,
        private router: Router,
        public snackBar: SnackBarService
    ) { }

    ngOnInit() {
        this.ps.CheckForSelectedPersonal();
        this.ps.selectedPersonal.subscribe(result => {
            this.personal = result;
        });
        this.ps.checkForSelectedInternkort();
        this.ps.selectedInternkort.subscribe(result => {
            this.internkort = result;
        });
    }

    newInternkort() {
        delete this.internkort.id;
        delete this.internkort.opprettet;
        this.ps.updateInternkort(this.internkort).then(success => {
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
