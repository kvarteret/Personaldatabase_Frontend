import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Account } from '../../models/account';
import { Observable } from 'rxjs/Observable';
import { AccountService } from './../../services/account.service'; 

@Component({
  selector: 'app-brukere',
  templateUrl: './brukere.component.html',
  styleUrls: ['./brukere.component.scss']
})
export class BrukereComponent implements OnInit {
    accountList: Account[] = null;
    loggedInAccount:Account;

    constructor(
        private router: Router,
        private as: AccountService
    ) { }

    ngOnInit() {
        this.as.getAllAccounts(); 
        this.as.AccountList.subscribe(result => {
            this.accountList = result;
            console.log(this.accountList.length); 
        });
    }

    editAccount(account: Account) {
        this.as.selectAccount(account);
        // Her må vi lage en egen profile hvor man redigerer eksterne (ikke egen bruker)
        this.router.navigate(['frame/profile']);
    }

    editRestriksjoner(account: Account) {
        this.as.selectAccount(account);
        this.router.navigate(['frame/edit-restriksjoner']);
    }

}
