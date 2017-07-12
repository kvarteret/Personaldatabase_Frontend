import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { DeleteDialogComponent } from './../../dialogs/delete-dialog/delete-dialog.component';
import { Gruppe } from './../../models/grupper';
import { GrupperService } from './../../services/grupper.service';
import { AccountService } from 'app/services/account.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { RouteConstants, EntityNameConstants, SessionConstants } from 'app/constants';

@Component({
    selector: 'app-grupper',
    templateUrl: './grupper.component.html',
    styleUrls: ['./grupper.component.scss']
})
export class GrupperComponent implements OnInit {
    grupper: Gruppe[];
    activeGrupper: Gruppe[] = [];
    inactiveGrupper: Gruppe[] = [];
    isAdmin: boolean;
    isTilskuer: boolean;

    constructor(
        private location: Location,
        private dialog: MdDialog,
        private gs: GrupperService,
        private as: AccountService,
        private router: Router,
        private snackBar: SnackBarService
    ) { }

    ngOnInit() {
        this.gs.checkForGrupper();
        this.gs.getAllGrupper();
        this.gs.grupper.subscribe(response => {
            this.grupper = response;
            this.sortGrupper(this.grupper);
        });
        this.isAdmin = this.as.isAdmin();
        this.isTilskuer = this.as.isTilskuer();
    }

    sortGrupper(grupper: Gruppe[]) {
        this.activeGrupper = [];
        this.inactiveGrupper = [];
        for (let i = 0; i < grupper.length; i++) {
            if (grupper[i].aktiv) {
                this.activeGrupper.push(grupper[i]);
            } else {
                this.inactiveGrupper.push(grupper[i]);
            }
        }
    }

    showGruppe(gruppe: Gruppe): any {
        this.gs.selectGruppe(gruppe);
        sessionStorage.removeItem(SessionConstants.TabGroupView);
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.GroupView]);
    }

    newGruppe() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewGroup]);
    }

    deleteGruppe(gruppe: Gruppe) {
        this.gs.removeGruppe(gruppe).then(success => {
                if (success) {
                    this.gs.getAllGrupper();
                    this.gs.grupper.subscribe(subResponse => {
                        this.grupper = subResponse;
                        this.sortGrupper(this.grupper);
                    });
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Group);
                } else {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Group);
                }
            });
    }

    openDeleteGroupDialog(gruppe: Gruppe) {
        const dialogRef = this.dialog.open(DeleteDialogComponent, {
            data: gruppe.navn
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deleteGruppe(gruppe); };
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
