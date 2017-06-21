import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Account } from '../../models/account';
import { Observable } from 'rxjs/Observable';
import { AccountService } from './../../services/account.service';
import { DeleteAccountDialog } from './../../dialogs/delete-account/delete-account.component'; 


@Component({
    selector: 'app-brukere',
    templateUrl: './brukere.component.html',
    styleUrls: ['./brukere.component.scss']
})
export class BrukereComponent implements OnInit {
    accountList: Account[] = [];
    loggedInAccount: Account;

    constructor(
        private router: Router,
        public dialog: MdDialog,
        public snackBar: MdSnackBar,
        private as: AccountService
    ) { }

    ngOnInit() {
        this.as.getAllAccounts();
        this.as.AccountList.subscribe(result => {
            this.accountList = result;
            console.log(this.accountList); 
        });
    }

    openDeleteAccountDialog(account: Account) {
        let dialogRef = this.dialog.open(DeleteAccountDialog, {
            data: account
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.deleteAccount(account);
            };
        }); 
    }
    deleteAccount(account: Account){
        this.as.DeleteAccount(account)
        .then(response =>{
            this.snackBar.open('Brukeren er slettet.', null, {
                duration:2000
            })
        })
    }

editAccount(account: Account) {
    this.as.selectAccount(account);
    // Her må vi lage en egen profile hvor man redigerer eksterne (ikke egen bruker)
    this.router.navigate(['frame/profile']);
}
addBruker(){
    this.router.navigate(['frame/add-user']);
}

viewBruker(account:Account){
    this.as.selectAccount(account);
    this.router.navigate(['frame/view-user']); 
}
}
