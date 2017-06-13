import { Component, OnInit } from '@angular/core';
import { Account } from '../../models/Account';
import { AccountService } from '../../services/account.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-edit-restriksjoner',
  templateUrl: './edit-restriksjoner.component.html',
  styleUrls: ['./edit-restriksjoner.component.scss']
})
export class EditRestriksjonerComponent implements OnInit {
    account: Account = null;
    status: number[];
    groups: object[];
    groupAdmin: boolean = false; 

    constructor(
        private as: AccountService,
        private router: Router,
    ) { }

    ngOnInit() {
        this.as.selectedAccount.subscribe(result => {
            this.account = result;
            console.log(this.account + " er selectedAdministrator");
            this.checkForGroupAdmin(); 
        });

        console.log(this.account);

        this.status = [0, 1, 2, 3];

        this.groups = [
            { id: 1, name: 'Kvartene' },
            { id: 2, name: 'Skjenkerne' },
            { id: 3, name: 'Vaktene' }
        ];
    }

    changeStatus() {
        console.log(this.account.status);
        // this.bs.editAdministrator();
        this.checkForGroupAdmin(); 
    }


    checkForGroupAdmin() {
        if (this.account.status == 2){
            this.groupAdmin = true;
        }
        else {
            this.groupAdmin = false;  
        }; 

    }

}
