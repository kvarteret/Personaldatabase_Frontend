import { Component, OnInit } from '@angular/core';
import { MdSnackBar } from '@angular/material';
import { RegisterAccount } from './../../../models/account';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { AccountService } from './../../../services/account.service';

@Component({
    selector: 'app-add-bruker',
    templateUrl: './add-bruker.component.html',
    styleUrls: ['./add-bruker.component.scss']
})

export class AddBrukerComponent implements OnInit {
    account: RegisterAccount = new RegisterAccount;
    isAdmin: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        private as: AccountService
    ) { }

    ngOnInit() {
        this.isAdmin = this.as.isAdmin();
    }

    registerAccount() {
        this.as.registerAccount(this.account)
            .then(result => {
                this.router.navigate(['/frame/users']);
            });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
