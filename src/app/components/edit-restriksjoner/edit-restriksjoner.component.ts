import { Component, OnInit } from '@angular/core';
import { Grupper } from './../../models/grupper';
import { Account } from '../../models/Account';
import { AccountService } from '../../services/account.service';
import { GrupperService } from '../../services/grupper.service';
import { Router } from '@angular/router';
import { StatusPipe } from './../../pipes/status-pipe';
@Component({
    selector: 'app-edit-restriksjoner',
    templateUrl: './edit-restriksjoner.component.html',
    styleUrls: ['./edit-restriksjoner.component.scss']
})
export class EditRestriksjonerComponent implements OnInit {
    account: Account = null;
    status = [
        {
            id: 0,
            status: 'Superadministrator'
        },
        {
            id: 1,
            status: 'Administrator'
        },
        {
            id: 2,
            status: 'Gruppeadministrator'
        },
        {
            id: 3,
            status: 'Tilskuer'
        }
    ];

    grupper: Grupper[] = [];
    groupAdmin: boolean = false;
    selectedAccountStatus;
    loadedStatus: string = '';

    constructor(
        private as: AccountService,
        private gs: GrupperService,
        private router: Router,
        private statusPipe: StatusPipe
    ) { }

    ngOnInit() {
        let that = this;
        this.as.checkForSelectedAccount();
        this.as.selectedAccount.subscribe(result => {
            this.account = result;
            this.selectAccountStatus(this.account.status);
            this.setLoadedStatus(this.account.status);
            this.checkForGroupAdmin();
        });
        this.gs.getAllGrupper()
            .then(response => {
                for (var i = 0; i < response.length; i++) {
                    if (response[i].aktiv) {
                        that.grupper.push(response[i]);
                    }
                }
            });
    }

    selectAccountStatus(i) {
        this.selectedAccountStatus = this.status[i];
    }

    setLoadedStatus(i) {
        this.loadedStatus = this.statusPipe.transform(i);
        console.log(this.loadedStatus);
    }

    changeStatus() {
        this.account.status = this.selectedAccountStatus.status; 
        this.as.changeAccountStatus(this.account)
        .then(response =>{
            console.log('is done'); 
        }); 
    }

    checkForGroupAdmin() {
        if (this.account.status == 2) {
            this.groupAdmin = true;
        }
        else {
            this.groupAdmin = false;
        };

    }



}
