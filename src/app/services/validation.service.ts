
import { Injectable, OnInit } from '@angular/core';
import { SnackBarService } from 'app/services/snackbar.service';


@Injectable()
export class ValidationService {

    constructor(
        public snackBar: SnackBarService
    ) { }

    validateEmail(email: string): boolean {
        const re = /\S+@\S+\.\S+/;
        return re.test(email);
    }

    allowNumbersOnly(event: any, str: string) {
        const pattern = /^[0-9]*$/;
        const inputChar = String.fromCharCode(event.charCode);
        let string;
        if (str !== null) {
            string = str.toString();
        } else { string = ''; }
        if (!pattern.test(inputChar)) {
            if (event.charCode === 0) {
                return;
            } else {
                event.preventDefault();
            }
        }
    }

    passwordChecker(password: string): boolean {

        if (password.length < 8) {
            this.openPasswordTooShortSnackBar();
            return false;
        }

        const uppercase = this.countUpperCaseChars(password);
        const numerical = this.countNumericalChars(password);

        if (!uppercase) {
            this.openNoUpperCaseSnackBar();
            return false;
        }
        if (!numerical) {
            this.openPasswordNotAlphaNumericalSnackBar();
            return false;
        }
        return true;
    }

    private countNumericalChars(str): boolean {
        for (let i = 0; i < str.length; i++) {
            if (!isNaN(str.charAt(i))) {
                return true;
            }
        }
        return false;
    }
    // TODO denne virker til å være defekt. But why....
    private countUpperCaseChars(str): boolean {
        for (let i = 0; i < str.length; i++) {
            if (str.charAt(i) === str.charAt(i).toUpperCase()) {
                return true;
            }
        }
        return false;
    }

    private openPasswordTooShortSnackBar(): void {
        this.snackBar.showCustomFeedback('Passordet må være lengre enn 8 tegn.', 2000);
    }

    private openPasswordNotAlphaNumericalSnackBar(): void {
        this.snackBar.showCustomFeedback('Passordet må inneholde minimum ett tall.', 2000);
    }

    private openNoUpperCaseSnackBar(): void {
        this.snackBar.showCustomFeedback('Passordet må inneholde minimum én stor bokstav.', 2000);
    }

    private openSuccessSnackBar(): void {
        this.snackBar.showCustomFeedback('Du kan nå logge inn med det nye passordet!', 5000);
    }

}
