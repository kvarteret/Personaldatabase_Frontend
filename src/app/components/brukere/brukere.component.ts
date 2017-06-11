import { Component, OnInit } from '@angular/core';
import { BrukerService } from '../../services/bruker.service';
import { AuthorizationService } from '../../services/authorization.service';
import { Router } from '@angular/router';
import { Administratorer } from '../../models/administratorer';
import { Observable } from 'rxjs/Observable';

@Component({
    selector: 'app-brukere',
    templateUrl: './brukere.component.html',
    styleUrls: ['./brukere.component.scss']
})
export class BrukereComponent implements OnInit {
    userList: Administratorer[] = null;
    innloggetBruker: Administratorer;
    canDelete: Boolean = false;
    constructor(
        private router: Router,
        private bs: BrukerService,
        private as: AuthorizationService
    ) { }

    ngOnInit() {
        this.bs.administratorList.subscribe(result => {
            this.userList = result;
        });
        this.as.bruker.subscribe(result => {
            this.innloggetBruker = result;
            if (this.innloggetBruker.status <= 1) {
                this.canDelete = true;
            }
        })
    }

    editAdministrator(administrator: Administratorer) {
        this.bs.selectAdministrator(administrator);
        this.router.navigate(['frame/profil']);
    }

    editRestriksjoner(administrator: Administratorer) {
        this.bs.selectAdministrator(administrator);
        this.router.navigate(['frame/edit-restriksjoner']);
    }

    addBruker() {
       // this.router.navigate(['/frame/new-bruker']);
    }

}
