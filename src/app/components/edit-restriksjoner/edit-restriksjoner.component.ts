import { Component, OnInit } from '@angular/core';
import { Grupper } from './../../models/grupper';
import { Account, AccountStatus} from '../../models/Account';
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
    grupper: Grupper[] = [];
    selectedGrupper: Grupper[] = []; 
    groupAdmin: boolean = false;
    selectedAccountStatus;
    status: string[] = []; 
    loadedStatus: AccountStatus; 

    constructor(
        private as: AccountService,
        private gs: GrupperService,
        private router: Router,
        private statusPipe: StatusPipe
    ) { }

    ngOnInit() {
        this.status = AccountStatus.toList(); 
        let that = this;
        this.as.checkForSelectedAccount();
        this.as.selectedAccount.subscribe(result => {
            this.account = result;
            this.setLoadedStatus(this.account); 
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

    setLoadedStatus(account: Account){
        this.selectedAccountStatus = AccountStatus.accountStatusToRoleName(this.account.status); 
    }

    changeStatus() {
        if(AccountStatus.roleNameToAccountStatus(this.selectedAccountStatus) == AccountStatus.GRUPPEADMIN){
            
        }

        this.account.status = this.selectedAccountStatus.status; 
        this.as.changeAccountStatus(this.account)
        .then(response =>{
            console.log('is done'); 
        }); 
    }

    selectAccountStatus(status: string){
        this.selectedAccountStatus = status;  
        this.checkForGroupAdmin(); 
    }

    selectGruppe(gruppe:Grupper){
        if(this.selectedGrupper.includes(gruppe)){
            this.selectedGrupper.splice(this.selectedGrupper.indexOf(gruppe));
        }
        else{
            this.selectedGrupper.push(gruppe); 
        }

        console.log(this.selectedGrupper); 
    }


    checkForGroupAdmin() {
        if (AccountStatus.roleNameToAccountStatus(this.selectedAccountStatus) == AccountStatus.GRUPPEADMIN) {
            this.groupAdmin = true;
        }
        else {
            this.groupAdmin = false;
        };
    }
}
