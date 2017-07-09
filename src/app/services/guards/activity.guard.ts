import { Injectable } from '@angular/core';
import { MdSnackBar } from '@angular/material';
import { CanActivate, CanActivateChild, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';

import { AccountService } from './../account.service';
import { AuthFeedbackConstants, RouteConstants } from 'app/constants';
import { ExtendedHttpService } from 'app/services/http.service';

@Injectable()
export class ActivityGuard implements CanActivate {

    constructor(
        private as: AccountService,
        private http: ExtendedHttpService,
        private router: Router,
        public snackBar: MdSnackBar
    ) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        const url: string = state.url;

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
        this.snackBar.open(AuthFeedbackConstants.InvalidSession, null, {
            duration: 5000
        });
    }
}
