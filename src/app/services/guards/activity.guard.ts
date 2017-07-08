import { Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AccountService } from './../account.service';
import { Observable } from 'rxjs/Observable';
import { MdSnackBar } from '@angular/material';
import { AuthFeedbackConstants, RouteConstants } from 'app/constants';

@Injectable()
export class ActivityGuard implements CanActivate {

    constructor(
        private as: AccountService,
        private router: Router,
        public snackBar: MdSnackBar
    ) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        const url: string = state.url;
        return this.as.pingAsTilskuer()
            .then(
            response => {
                if (response.status = 200) {
                    return true;
                }
                this.router.navigate([RouteConstants.Login]);
                this.snackBar.open(AuthFeedbackConstants.InvalidSession, null, {
                    duration: 5000
                });
                return false;
            })
            .catch(response => {
                if (response.status = 401) {
                    this.router.navigate([RouteConstants.Login]);
                    this.snackBar.open(AuthFeedbackConstants.InvalidSession, null, {
                        duration: 5000
                    });
                }
                if (response.status = 403) {
                    this.router.navigate([RouteConstants.AccessDenied]);
                    this.snackBar.open(AuthFeedbackConstants.AccessDenied, null, {
                        duration: 5000
                    });
                }
                return false;
            });
    }
}
