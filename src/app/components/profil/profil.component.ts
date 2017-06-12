import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { AccountService } from '../../services/account.service';
import { Account } from '../../models/account'; 
import { BrukerService } from '../../services/bruker.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-profil',
    templateUrl: './profil.component.html',
    styleUrls: ['./profil.component.scss']
})
export class ProfilComponent implements OnInit {
    account;
    constructor(
        private bs: BrukerService,
        private as: AccountService,
        private router: Router,
        private snackBar: MdSnackBar
    ) { }

    ngOnInit() {
        this.as.LoggedInAccount.subscribe(
            result => {
                this.account = result;
            });
    }

    saveAccount(){


    }

    // saveAdministrator() {
    //     let result = this.bs.updateAdministrator(this.administrator);
    //     if (result) {
    //         let snackBarRef = this.snackBar.open('Brukeren er oppdatert');
    //         setTimeout(function () {
    //             snackBarRef.dismiss();
    //         }, 2000);
    //     }
    // }

    changePassword() {

    }
}