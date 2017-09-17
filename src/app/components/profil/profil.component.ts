import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { StatusPipe } from '../../pipes/status-pipe';
import { AccountService } from '../../services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { ValidationService } from 'app/services/validation.service';
import { Account } from '../../models/account';
import { EntityNameConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-profil',
    templateUrl: './profil.component.html',
    styleUrls: ['./profil.component.scss']
})
export class ProfilComponent implements OnInit {
    account;
    status = '';
    password = {
        old: '',
        new: '',
        repeat: ''
    };

    changePasswordActive: boolean;

    constructor(
        private location: Location,
        private as: AccountService,
        private snackBar: SnackBarService,
        private vs: ValidationService,
        private statusPipe: StatusPipe
    ) { }

    ngOnInit() {
        this.as.loggedInAccount.subscribe(
            result => {
                this.account = result;
                this.status = this.statusPipe.convert(this.account.status);
            });
    }

    saveAccount() {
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
        this.as.updateAccount(this.account)
            .then(() => {
                this.snackBar.showUpdateSuccessFeedback('Brukeren');
            })
            .catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showUpdateFailureFeedback('Brukeren');
                }
            });
    }

    togglePasswordChange() {
        this.changePasswordActive = !this.changePasswordActive;
    }

    changePassword() {
          if (this.password.new !== this.password.repeat) {
            this.openInconsistencySnackBar();
            return;
        }
        const validPassword = this.vs.passwordChecker(this.password.new);
        if (!validPassword) {
            return;
        }

        this.as.changePassword(this.password.old, this.password.new)
            .then(response => {
                this.snackBar.showCustomFeedback('Passordet ble oppdatert.', 5000);
                this.togglePasswordChange();
            })
            .catch(error => {
                this.snackBar.showCustomFeedback('Passordet ble ikke oppdatert.', 5000);
            });
    }

    openInconsistencySnackBar() {
        this.snackBar.showCustomFeedback('Feltene stemmer ikke overens!', 2000);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
