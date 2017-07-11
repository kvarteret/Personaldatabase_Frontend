import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

import { AccountService } from './../account.service';
import { AuthFeedbackConstants, RouteConstants } from 'app/constants';
import { ExtendedHttpService } from 'app/services/http.service';
import { SnackBarService } from 'app/services/snackbar.service';

@Injectable()
export class ActivityGuard implements CanActivate {

    constructor(
        private as: AccountService,
        private http: ExtendedHttpService,
        private router: Router,
        public snackBar: SnackBarService
    ) { }

    canActivate() {
        return this.http.refreshTokenIfNeeded().then(
            response => {
                if (response) {
                    return true;
                }
                this.redirectToLogin();
                return false;
            })
            .catch(error => {
                this.redirectToLogin();
                console.log('Error in ActivityGuard');
                return false;
            });
    }

    private redirectToLogin() {
        this.router.navigate([RouteConstants.Login]);
        this.snackBar.showCustomFeedback(AuthFeedbackConstants.InvalidSession, 5000);
    }
}
