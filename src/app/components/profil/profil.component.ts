import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { StatusPipe } from '../../pipes/status-pipe';
import { AccountService } from '../../services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { Account } from '../../models/account';
import { EntityNameConstants } from 'app/constants';

@Component({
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
        this.as.updateAccount(this.account);
    }

    togglePasswordChange() {
        this.changePasswordActive = !this.changePasswordActive;
    }

    changePassword() {
        this.as.changePassword(this.password.old, this.password.new)
            .then(response => {
                this.snackBar.showCustomFeedback('Passordet ble oppdatert.', 5000);
                this.togglePasswordChange();
            })
            .catch(error => {
                this.snackBar.showCustomFeedback('Passordet ble ikke oppdatert.', 5000);
            });
    }

    passwordChecker() {
        if (this.password.new !== this.password.repeat) {
            this.openInconsistencySnackBar();
            return;
        } else if (this.password.new.length < 8) {
            this.openPasswordTooShortSnackBar();
            return;
        }

        const uppercase = this.countUpperCaseChars(this.password.new);
        const numerical = this.countNumericalChars(this.password.new);

        if (!uppercase) {
            this.openNoUpperCaseSnackBar();
            return;
        }
        if (!numerical) {
            this.openPasswordNotAlphaNumericalSnackBar();
            return;
        }
        this.changePassword();
    }

    openInconsistencySnackBar() {
        this.snackBar.showCustomFeedback('Feltene stemmer ikke overens!');
    }

    openPasswordTooShortSnackBar() {
        this.snackBar.showCustomFeedback('Passordet må være lengre enn 8 tegn.');
    }

    openPasswordNotAlphaNumericalSnackBar() {
        this.snackBar.showCustomFeedback('Passordet må inneholde minimum ett tall.');
    }

    openNoUpperCaseSnackBar() {
        this.snackBar.showCustomFeedback('Passordet må inneholde minimum én stor bokstav.');
    }

    openSuccessSnackBar() {
        this.snackBar.showCustomFeedback('Du kan nå logge inn med det nye passordet!', 5000);
    }

    countNumericalChars(str) {
        for (let i = 0; i < str.length; i++) {
            if (!isNaN(str.charAt(i))) {
                return true;
            }
        }
        return false;
    }

    countUpperCaseChars(str) {
        for (let i = 0; i < str.length; i++) {
            if (str.charAt(i) === str.charAt(i).toUpperCase()) { return true; }
        }
        return false;
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
