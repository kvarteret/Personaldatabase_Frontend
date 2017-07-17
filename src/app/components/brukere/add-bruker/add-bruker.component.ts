import { Component, OnInit } from '@angular/core';
import { RegisterAccount } from './../../../models/account';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { AccountService } from './../../../services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants } from 'app/constants';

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
        public snackBar: SnackBarService,
        private as: AccountService
    ) { }

    ngOnInit() {
        this.isAdmin = this.as.isAdmin();
    }

    registerAccount() {
        this.as.registerAccount(this.account)
            .then(success => {
                if (success) {
                    this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.Users]);
                }
            });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
