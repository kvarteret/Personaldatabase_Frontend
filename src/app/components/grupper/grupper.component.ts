import { Component, OnInit } from '@angular/core';
import { MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';

import { DeleteGruppeDialogComponent } from './../../dialogs/delete-gruppe/delete-gruppe.component';
import { Grupper } from './../../models/grupper';
import { GrupperService } from './../../services/grupper.service';
import { AccountService } from 'app/services/account.service';

@Component({
    selector: 'app-grupper',
    templateUrl: './grupper.component.html',
    styleUrls: ['./grupper.component.scss']
})
export class GrupperComponent implements OnInit {
    grupper: Grupper[];
    activeGrupper: Grupper[] = [];
    inactiveGrupper: Grupper[] = [];
    isAdmin: boolean;

    constructor(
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

    sortGrupper(grupper: Grupper[]) {
        console.log('vi er i sortGrupper');
        console.log(grupper);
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

    showGruppe(gruppe: Grupper): any {
        this.gs.selectGruppe(gruppe);
        this.router.navigate(['frame/gruppe-view']);
    }

    newGruppe() {
        this.router.navigate(['/frame/new-group']);
    }

    deleteGruppe(gruppe: Grupper) {
        this.gs.removeGruppe(gruppe)
            .then(response => {
                this.gs.getAllGrupper();
                this.gs.grupper.subscribe(subResponse => {
                    this.grupper = subResponse;
                    this.sortGrupper(this.grupper);
                });
            })
            .catch(error => {
                this.snackBar.open('Noe gikk feil! Prøv igjen senere.', null, {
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
        this.router.navigate(['frame/hjem']);
    }
}
