import { Component, OnInit, Pipe, PipeTransform } from '@angular/core';
import { MdSnackBar } from '@angular/material';
import { Account } from './../../../models/account';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { AccountService } from './../../../services/account.service';
import { StatusPipe } from './../../../pipes/status-pipe';
import { RouteConstants } from 'app/constants';

@Component({
    selector: 'app-view-bruker',
    templateUrl: './view-bruker.component.html',
    styleUrls: ['./view-bruker.component.scss']
})

export class ViewBrukerComponent implements OnInit {
    account: Account = new Account;
    status: String = '';
    isAdmin: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public snackBar: MdSnackBar,
        private as: AccountService,
        private pipe: StatusPipe
    ) { }

    ngOnInit() {
        this.as.checkForSelectedAccount();
        this.as.selectedAccount.subscribe(
            response => {
                this.account = response;
                this.status = this.pipe.convert(this.account.status);
            });
        this.isAdmin = this.as.isAdmin();
    }

    updateAccount() {
        const account = this.account;
        this.as.updateAccount(account).then(
            response => {
                this.snackBar.open('Profilen ble oppdatert.', null, {
                    duration: 2000
                });
            });
    }

    changeRestrictions() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.EditUserRestrictions]);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
