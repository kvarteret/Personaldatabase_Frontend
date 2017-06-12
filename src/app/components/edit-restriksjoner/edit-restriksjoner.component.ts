import { Component, OnInit } from '@angular/core';
import { Administratorer } from '../../models/Administratorer';
import { BrukerService } from '../../services/bruker.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-edit-restriksjoner',
  templateUrl: './edit-restriksjoner.component.html',
  styleUrls: ['./edit-restriksjoner.component.scss']
})
export class EditRestriksjonerComponent implements OnInit {
    administrator: Administratorer = null;
    status: number[];
    groups: object[];
    groupAdmin: boolean = false; 

    constructor(
        private bs: BrukerService,
        private router: Router,
    ) { }

    ngOnInit() {
        this.bs.selectedAdministrator.subscribe(result => {
            this.administrator = result;
            console.log(this.administrator + " er selectedAdministrator");
            this.checkForGroupAdmin(); 
        });

        console.log(this.administrator);

        this.status = [0, 1, 2, 3];

        this.groups = [
            { id: 1, name: 'Kvartene' },
            { id: 2, name: 'Skjenkerne' },
            { id: 3, name: 'Vaktene' }
        ];
    }

    changeStatus() {
        console.log(this.administrator.status);
        // this.bs.editAdministrator();
        this.checkForGroupAdmin(); 
    }


    checkForGroupAdmin() {
        if (this.administrator.status == 2){
            this.groupAdmin = true;
        }
        else {
            this.groupAdmin = false;  
        }; 

    }

}
