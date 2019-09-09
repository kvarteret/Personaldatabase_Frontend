import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { RouteConstants, SessionConstants } from 'app/constants';
import { Personal } from 'app/models/personal';

@Component({
    moduleId: module.id,
    selector: 'app-personell',
    templateUrl: './personell.component.html',
    styleUrls: ['./personell.component.scss']
})
export class PersonellComponent implements OnInit {
    selectedPersonal: Personal;
    sessionKey = SessionConstants.AdvancedSearchP;
    isTilskuer: Boolean;

    constructor(
        private location: Location,
        private router: Router
    ) { }

    ngOnInit() { }

    newPersonal() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewPerson]);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}


