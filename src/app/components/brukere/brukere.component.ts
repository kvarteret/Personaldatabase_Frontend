import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { MdDialog } from '@angular/material';
import { Account } from '../../models/account';
import { AccountService } from './../../services/account.service';
import { ScreenService } from './../../services/screen.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { DeleteDialogComponent } from 'app/dialogs/delete-dialog/delete-dialog.component';
import { RouteConstants, EntityNameConstants } from 'app/constants';

@Component({
    selector: 'app-brukere',
    templateUrl: './brukere.component.html',
    styleUrls: ['./brukere.component.scss']
})
export class BrukereComponent implements OnInit {
    accountList: Account[] = [];
    isAdmin: boolean;
    smallScreen: boolean;

    constructor(
        private location: Location,
        private router: Router,
        public dialog: MdDialog,
        public snackBar: SnackBarService,
        private as: AccountService,
        private ss: ScreenService
    ) { }

    ngOnInit() {
        this.as.getAllAccounts();
        this.as.accountList.subscribe(result => {
            this.accountList = result;
            console.log(this.accountList);
        });
        this.isAdmin = this.as.isAdmin();
        this.ss.smallScreen.subscribe( response => {
            this.smallScreen = response;
        });
    }

    openDeleteAccountDialog(account: Account) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: account.username
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.deleteAccount(account);
            };
        });
    }

    deleteAccount(account: Account) {
        this.as.deleteAccount(account).then(success => {
                if (success) {
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.User);
                } else {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.User);
                }
            });
    }

    addBruker() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.AddUser]);
    }

    viewBruker(account: Account) {
        this.as.selectAccount(account);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.UserView]);
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
