import { Component, OnInit } from '@angular/core';
import { Http } from '@angular/http';
import { Router } from '@angular/router';

import { MdSnackBar } from '@angular/material';

import { Account, AccountStatus, ChangeUserRoleModel } from '../../models/account';
import { Gruppe } from './../../models/grupper';

import { AccountService } from '../../services/account.service';
import { GrupperService } from '../../services/grupper.service';
import { ServerService } from '../../services/server.service';

@Component({
    selector: 'app-edit-restriksjoner',
    templateUrl: './edit-restriksjoner.component.html',
    styleUrls: ['./edit-restriksjoner.component.scss']
})
export class EditRestriksjonerComponent implements OnInit {
    account: Account = null;
    grupper: Gruppe[] = [];
    selectedGrupper: Gruppe[] = [];
    accessibleGrupper: Gruppe[] = [];
    groupAdmin = false;
    selectedAccountStatus;
    status: string[] = [];
    loadedStatus: AccountStatus;
    isAdmin: boolean;

    constructor(
        private as: AccountService,
        private gs: GrupperService,
        private ss: ServerService,
        private router: Router,
        public snackBar: MdSnackBar,
        private http: Http
    ) { }

    ngOnInit() {
        this.status = AccountStatus.toList();
        const that = this;
        this.as.checkForSelectedAccount();
        this.as.selectedAccount.subscribe(result => {
            this.account = result;
            this.setLoadedStatus(this.account);
            this.checkForGroupAdmin();
        });

        this.gs.getAllGrupper()
            .then(response => {
                for (let i = 0; i < response.length; i++) {
                    if (response[i].aktiv) {
                        that.grupper.push(response[i]);
                    }
                }
            });
        this.isAdmin = this.as.isAdmin();
    }

    setLoadedStatus(account: Account) {
        this.selectedAccountStatus = AccountStatus.accountStatusToRoleName(this.account.status);
    }

    changeStatus() {
        const NewUserRole = {
            Status: AccountStatus.roleNameToAccountStatus(this.selectedAccountStatus),
            UserId: this.account.id
        };
        this.checkForGroupAdmin();
        this.as.changeAccountStatus(NewUserRole)
            .then(response => {
                this.checkForGroupAdmin();
                this.as.updateAfterStatusChange(NewUserRole);
                this.snackBar.open('Ny restriksjon er satt.', null, {
                    duration: 5000
                });
            });
    }

    selectAccountStatus(status: string) {
        this.selectedAccountStatus = status;

    }

    selectGruppe(gruppe: Gruppe) {
        if (this.selectedGrupper.includes(gruppe)) {
            this.selectedGrupper.splice(this.selectedGrupper.indexOf(gruppe));
        } else {
            this.selectedGrupper.push(gruppe);
        }
    }

    getAssociatedGroups() {
        this.as.getAssociatedGrupper(this.account.id)
            .then(response => {
                this.accessibleGrupper = response.json();
                console.log(this.accessibleGrupper + ' her er det noe mer');
                console.log(JSON.stringify(this.accessibleGrupper[1]));
                this.filterGrupper();
            });
    }

    checkForGroupAdmin() {
        if (AccountStatus.roleNameToAccountStatus(this.selectedAccountStatus) === AccountStatus.GRUPPEADMIN) {
            this.groupAdmin = true;
            this.getAssociatedGroups();
        } else {
            this.groupAdmin = false;
        };
    }

    filterGrupper() {
        for (let i = 0; i < this.grupper.length; i++) {
            for (let k = 0; k < this.accessibleGrupper.length; k++) {
                if (this.grupper[i].id === this.accessibleGrupper[k].id) {
                    this.grupper.splice(i, 1);
                }
            }
        }
    }

    popFromGrupper(gruppe) {
        for (let i = 0; i < this.grupper.length; i++) {
            if (gruppe.id === this.grupper[i].id) {
                this.grupper.splice(i, 1);
                this.accessibleGrupper.push(gruppe);
            }
        }
    }

    popFromAccessibleGrupper(gruppe) {
        for (let i = 0; i < this.accessibleGrupper.length; i++) {
            if (gruppe.id === this.accessibleGrupper[i].id) {
                this.accessibleGrupper.splice(i, 1);
                this.grupper.push(gruppe);
            }
        }
    }

    addGroupAdmin(gruppe) {
        return this.http.get(this.ss.server + 'grupper/AddGroupAdmin/' + gruppe.id + '/' + this.account.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(response => {
                this.popFromGrupper(gruppe);
                this.snackBar.open('Gruppenkobling til ' + gruppe.navn + ' er lagt til.', null, {
                    duration: 2000
                });
            });
    }

    removeGroupAdmin(gruppe) {
        return this.http.get(this.ss.server + 'grupper/RemoveGroupAdmin/' + gruppe.id + '/' + this.account.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(response => {
                this.popFromAccessibleGrupper(gruppe);
            });
    }

    // NAVIGATION
    back() {
        this.router.navigate(['frame/users']);
    }
}
