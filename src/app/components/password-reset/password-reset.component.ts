import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { MdSnackBar } from '@angular/material';
import { AccountService } from './../../services/account.service';
import { LoginAccount } from './../../models/account';
import { Constants } from 'app/constants';

@Component({
    selector: 'app-password-reset',
    templateUrl: './password-reset.component.html',
    styleUrls: ['./password-reset.component.scss']
})
export class PasswordResetComponent {
    password = {
        new: '',
        repeat: ''
    };
    settingPassword: boolean = false;
    username: string;
    code: string;

    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        private accService: AccountService
    ) { }


    passwordReset() {
        this.accService.resetPassword(this.username, this.password.new, this.code)
            .then(result => {
                this.openSuccessSnackBar();
                this.router.navigate(['/login']); 
            })
    }

    passwordChecker() {

        if (this.password.new != this.password.repeat) {
            this.openInconsistencySnackBar();
            return;
        }

        else if (this.password.new.length < 8) {
            this.openPasswordTooShortSnackBar();
            return;
        }

        let uppercase = this.countUpperCaseChars(this.password.new);
        let numerical = this.countNumericalChars(this.password.new);

        if (!uppercase) {
            this.openNoUpperCaseSnackBar();
            return;
        }
        if (!numerical) {
            this.openPasswordNotAlphaNumericalSnackBar();
            return;
        }
        this.passwordReset();
    }

    openInconsistencySnackBar() {
        this.snackBar.open('Feltene stemmer ikke overens!', null, {
            duration: 2000,
        });
    }

    openPasswordTooShortSnackBar() {
        this.snackBar.open('Passordet må være lengre enn 8 tegn', null, {
            duration: 2000,
        });
    }

    openPasswordNotAlphaNumericalSnackBar() {
        this.snackBar.open('Passordet må inneholde minimum ett tall', null, {
            duration: 2000,
        });
    }

    openNoUpperCaseSnackBar() {
        this.snackBar.open('Passordet må inneholde minimum én stor bokstav.', null, {
            duration: 2000,
        }); 
    }

    openSuccessSnackBar(){
        this.snackBar.open('Du kan nå logge inn med det nye passordet!', null,{
            duration: 5000
        }); 
    }

    countNumericalChars(str) {
        for (var i = 0; i < str.length; i++) {
            if (!isNaN(str.charAt(i))) {
                return true;
            }
        }
        return false;
    }

    countUpperCaseChars(str) {
        for (var i = 0; i < str.length; i++) {
            if (str.charAt(i) == str.charAt(i).toUpperCase()) { return true; }
        }
        return false;
    }
}

