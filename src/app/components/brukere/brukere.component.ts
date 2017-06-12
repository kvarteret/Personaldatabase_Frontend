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
    administratorList: Administratorer[] = null;
    innloggetAdministrator:Administratorer

    constructor(
        private router: Router,
        private bs: BrukerService,
    ) { }

    ngOnInit() {
        this.bs.administratorList.subscribe(result => {
            this.administratorList = result;
        });
    }

    editAdministrator(administrator: Administratorer) {
        this.bs.selectAdministrator(administrator);
        // Her må vi lage en egen profile hvor man redigerer eksterne (ikke egen bruker)
        this.router.navigate(['frame/profile']);
    }

    editRestriksjoner(administrator: Administratorer) {
        this.bs.selectAdministrator(administrator);
        console.log(administrator + " er selectedAdministrator, med status: " + administrator.status);
        this.router.navigate(['frame/edit-restriksjoner']);
    }

}
