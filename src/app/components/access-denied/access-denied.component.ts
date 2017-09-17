import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { Account } from '../../models/account';
import { AccountService } from './../../services/account.service';
import { LocalStorageConstants, RouteConstants } from 'app/constants';

@Component({
    moduleId: module.id,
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
        if (localStorage.getItem(LocalStorageConstants.AccessToken) == null ||
            Number.parseInt(localStorage.getItem(LocalStorageConstants.Expiration)) < Date.now()) {
            this.router.navigate([RouteConstants.Login]);
        }
    }

    back() {
        this.location.back();
    }
}
