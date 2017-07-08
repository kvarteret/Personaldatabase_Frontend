import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { StatusPipe } from '../../pipes/status-pipe';
import { AccountService } from '../../services/account.service';
import { Account } from '../../models/account';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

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
        private router: Router,
        private snackBar: MdSnackBar,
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
                this.snackBar.open('Passordet ble oppdatert.', null, {
                    duration: 5000
                });
                this.togglePasswordChange();
            })
            .catch(error => {
                this.snackBar.open('Passordet ble ikke oppdatert.', null, {
                    duration: 5000
                });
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
        this.snackBar.open('Feltene stemmer ikke overens!', null, {
            duration: 2000,
        });
    }

    openPasswordTooShortSnackBar() {
        this.snackBar.open('Passordet må være lengre enn 8 tegn.', null, {
            duration: 2000,
        });
    }

    openPasswordNotAlphaNumericalSnackBar() {
        this.snackBar.open('Passordet må inneholde minimum ett tall.', null, {
            duration: 2000,
        });
    }

    openNoUpperCaseSnackBar() {
        this.snackBar.open('Passordet må inneholde minimum én stor bokstav.', null, {
            duration: 2000,
        });
    }

    openSuccessSnackBar() {
        this.snackBar.open('Du kan nå logge inn med det nye passordet!', null, {
            duration: 5000
        });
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
