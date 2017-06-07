import { Component, OnInit } from '@angular/core';
import { BrukerService } from '../../services/bruker.service';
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
    innloggetBruker:Administratorer

    constructor(
        private router: Router,
        private bs: BrukerService,
    ) { }

    ngOnInit() {
        this.bs.administratorList.subscribe(result => {
            this.userList = result;
        });
        this.innloggetBruker.status = 2; 
        if(this.innloggetBruker.status == 2){

        }
    }

    editAdministrator(administrator: Administratorer) {
        this.bs.selectAdministrator(administrator);
        this.router.navigate(['frame/profil']);
    }

    editRestriksjoner(administrator: Administratorer) {
        this.bs.selectAdministrator(administrator);
        this.router.navigate(['frame/edit-restriksjoner']);
    }

}
