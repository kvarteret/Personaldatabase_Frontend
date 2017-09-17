import { Component, OnInit } from '@angular/core';
import { AccountRegisterModel } from './../../../models/account';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { AccountService } from './../../../services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { ValidationService } from 'app/services/validation.service';
import { RouteConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-add-bruker',
    templateUrl: './add-bruker.component.html',
    styleUrls: ['./add-bruker.component.scss']
})

export class AddBrukerComponent implements OnInit {
    account: AccountRegisterModel = new AccountRegisterModel;
    isAdmin: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: SnackBarService,
        private as: AccountService,
        private vs: ValidationService
    ) { }

    ngOnInit() {
        this.isAdmin = this.as.isAdmin();
    }

    registerAccount() {
        if (!this.account.name) {
            this.snackBar.showMissingInputFeedback('Navn');
            return;
        }
        if (!this.account.username) {
            this.snackBar.showMissingInputFeedback('Brukernavn');
            return;
        }
        if (!this.account.email) {
            this.snackBar.showMissingInputFeedback('E-post');
            return;
        }
        if (!this.account.password) {
            this.snackBar.showMissingInputFeedback('Passord');
            return;
        }
        const validEmail = this.vs.validateEmail(this.account.email);
        if (!validEmail) {
            this.snackBar.showCustomFeedback('E-post adressen er ugyldig.', 2000);
            return;
        }

        const validPassword = this.vs.passwordChecker(this.account.password);
        if (!validPassword) {
            return;
        }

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
