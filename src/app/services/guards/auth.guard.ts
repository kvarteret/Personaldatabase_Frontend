import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AccountService } from './../account.service';
import { Observable } from 'rxjs/Observable';
import { MdSnackBar } from '@angular/material';

@Injectable()
export class AuthGuard implements CanActivate {

    constructor(
        private as: AccountService,
        private router: Router
    ) { }

    canActivate() {
        if (!this.as.isAdmin()) {
            this.router.navigate(['access-denied']);
            return false;
        }
        return true;
    }
}
