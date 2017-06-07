import { Component, OnInit } from '@angular/core';
import { Administratorer } from '../../models/Administratorer';
import { BrukerService } from '../../services/bruker.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-edit-restriksjoenr',
  templateUrl: './edit-restriksjoner.component.html',
  styleUrls: ['./edit-restriksjoner.component.scss']
})
export class EditRestriksjonerComponent implements OnInit {
    administrator: Administratorer = null;
    status_rang: string[];
    groups: object[];
    groupAdmin: boolean = false; 

    constructor(
        private bs: BrukerService,
        private router: Router,
    ) { }

    ngOnInit() {
        this.bs.selectedAdministrator.subscribe(result => {
            this.administrator = result;
            this.checkForGroupAdmin(); 
        });
       
        this.status_rang = ["Administrator", "Gruppeadministrator", "Tilskuer",];
        this.groups = [
            { id: 1, name: 'Kvartene' },
            { id: 2, name: 'Skjenkerne' },
            { id: 3, name: 'Vaktene' }
        ];
        console.log(this.status_rang);
    }

    changeStatus() {
        console.log(this.administrator.status);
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
