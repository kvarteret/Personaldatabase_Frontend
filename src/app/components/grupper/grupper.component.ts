import { Component, OnInit } from '@angular/core';
import { MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { DeleteGruppeDialogComponent } from './../../dialogs/delete-gruppe/delete-gruppe.component';
import { Gruppe } from './../../models/grupper';
import { GrupperService } from './../../services/grupper.service';
import { AccountService } from 'app/services/account.service';
import { RouteConstants } from 'app/constants';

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

    constructor(
        private location: Location,
        public dialog: MdDialog,
        private gs: GrupperService,
        private as: AccountService,
        private router: Router,
        public snackBar: MdSnackBar
    ) { }

    ngOnInit() {
        this.gs.checkForGrupper();
        this.gs.getAllGrupper();
        this.gs.grupper.subscribe(response => {
            this.grupper = response;
            this.sortGrupper(this.grupper);
        });
        this.isAdmin = this.as.isAdmin();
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
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.GroupView]);
    }

    newGruppe() {
        this.router.navigate([RouteConstants.Frame + '/' + RouteConstants.NewGroup]);
    }

    deleteGruppe(gruppe: Gruppe) {
        this.gs.removeGruppe(gruppe)
            .then(response => {
                this.gs.getAllGrupper();
                this.gs.grupper.subscribe(subResponse => {
                    this.grupper = subResponse;
                    this.sortGrupper(this.grupper);
                });
            })
            .catch(error => {
                this.snackBar.open('Noe gikk galt. Prøv igjen senere.', null, {
                    duration: 2000
                });
            });

    }
    openDeleteGroupDialog(gruppe: any) {
        const dialogRef = this.dialog.open(DeleteGruppeDialogComponent, {
            data: gruppe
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
