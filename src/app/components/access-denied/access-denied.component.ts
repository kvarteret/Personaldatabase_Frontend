import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { Account } from '../../models/account';
import { AccountService } from './../../services/account.service';
import { TokenConstants, RouteConstants } from 'app/constants';

@Component({
    selector: 'app-access-denied',
    templateUrl: './access-denied.component.html',
    styleUrls: ['./access-denied.component.scss']
})
export class AccessDeniedComponent implements OnInit {
    accountList: Account[] = [];
    isAdmin: boolean;

    constructor(
        private location: Location,
        private router: Router,
        private as: AccountService
    ) { }

    ngOnInit() {
        if (localStorage.getItem(TokenConstants.AccessToken) == null ||
            Date.parse(localStorage.getItem(TokenConstants.Expiration)) < Date.now()) {
            this.router.navigate([RouteConstants.Login]);
        }
    }

    back() {
        this.location.back();
    }
}
