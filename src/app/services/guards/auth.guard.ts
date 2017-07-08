import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AccountService } from './../account.service';
import { Observable } from 'rxjs/Observable';
import { MdSnackBar } from '@angular/material';
import { RouteConstants } from 'app/constants';

@Injectable()
export class AdminGuard implements CanActivate {

    constructor(
        private as: AccountService,
        private router: Router
    ) { }

    canActivate() {
        if (!this.as.isAdmin()) {
            this.router.navigate([RouteConstants.AccessDenied]);
            return false;
        }
        return true;
    }
}

@Injectable()
export class GruppeadminGuard implements CanActivate {

    constructor(
        private as: AccountService,
        private router: Router
    ) { }

    canActivate() {
        if (!this.as.isGruppeadmin() && !this.as.isAdmin()) {
            this.router.navigate([RouteConstants.AccessDenied]);
            return false;
        }
        return true;
    }
}
