import { Component, OnInit } from '@angular/core';
import { Account } from './../../../models/account';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { AccountService } from './../../../services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { ValidationService } from 'app/services/validation.service';
import { StatusPipe } from './../../../pipes/status-pipe';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-view-bruker',
    templateUrl: './view-bruker.component.html',
    styleUrls: ['./view-bruker.component.scss']
})

export class ViewBrukerComponent implements OnInit {
    account: Account = new Account;
    status: String = '';
    isAdmin: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: SnackBarService,
        private as: AccountService,
        private vs: ValidationService,
        private pipe: StatusPipe
    ) { }

    ngOnInit() {
        this.as.checkForSelectedAccount();
        this.as.selectedAccount.subscribe(
            response => {
                this.account = response;
                this.status = this.pipe.convert(this.account.status);
            });
        this.isAdmin = this.as.isAdmin();
    }

    updateAccount() {
        if (!this.account.name) {
            this.snackBar.showMissingInputFeedback('Navn');
            return;
        }
        if (!this.account.email) {
            this.snackBar.showMissingInputFeedback('E-post');
            return;
        }
               const validEmail = this.vs.validateEmail(this.account.email);
        if (!validEmail) {
            this.snackBar.showCustomFeedback('E-post adressen er ugyldig.', 2000);
            return;
        }

        this.as.updateAccount(this.account).then(success => {
                if (success) {
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.User);
                } else {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.User);
                }
            });
    }

    changeRestrictions() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditUserRestrictions]);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
