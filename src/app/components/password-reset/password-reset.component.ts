import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AccountService } from './../../services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants } from 'app/constants';

@Component({
    moduleId: module.id,
    selector: 'app-password-reset',
    templateUrl: './password-reset.component.html',
    styleUrls: ['./password-reset.component.scss']
    
})
export class PasswordResetComponent implements OnInit {
    password = {
        new: '',
        repeat: ''
    };
    settingPassword = false;
    username: string;
    code: string;

    constructor(
        private router: Router,
        public snackBar: SnackBarService,
        private accService: AccountService
    ) { }
    ngOnInit() {
        this.code = this.router.url.split("?kode=")[1];
    }

    passwordReset() {
        this.accService.resetPassword(this.username, this.password.new, this.code)
            .then(result => {
                if (result.status === 400) {
                    this.snackBar.showCustomFeedback('Forandring av passord mislyktes. Prøv igjen senere.', 5000);
                }
                if (result.status === 200) {
                    this.openSuccessSnackBar();
                    this.settingPassword = false;
                    this.router.navigate([RouteConstants.Login]);
                }
                return;
            })
            .catch(error => {
                this.settingPassword = false;
                if (error.status === 400) {
                    this.snackBar.showCustomFeedback('Forandring av passord mislyktes. Prøv igjen senere.', 5000);
                    return;
                }
            });
    }

    passwordChecker() {
        this.settingPassword = true;
        if (this.password.new !== this.password.repeat) {
            this.openInconsistencySnackBar();
            this.settingPassword = false;

            return;
        } else if (this.password.new.length < 8) {
            this.openPasswordTooShortSnackBar();
            this.settingPassword = false;
            return;
        }

        const uppercase = this.countUpperCaseChars(this.password.new);
        const numerical = this.countNumericalChars(this.password.new);

        if (!uppercase) {
            this.openNoUpperCaseSnackBar();
            this.settingPassword = false;
            return;
        }
        if (!numerical) {
            this.openPasswordNotAlphaNumericalSnackBar();
            this.settingPassword = false;
            return;
        }
        this.passwordReset();
    }

    openInconsistencySnackBar() {
        this.snackBar.showCustomFeedback('Feltene stemmer ikke overens!', 2000);
    }

    openPasswordTooShortSnackBar() {
        this.snackBar.showCustomFeedback('Passordet må være lengre enn 8 tegn.', 2000);
    }

    openPasswordNotAlphaNumericalSnackBar() {
        this.snackBar.showCustomFeedback('Passordet må inneholde minimum ett tall.', 2000);
    }

    openNoUpperCaseSnackBar() {
        this.snackBar.showCustomFeedback('Passordet må inneholde minimum én stor bokstav.', 2000);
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
}

