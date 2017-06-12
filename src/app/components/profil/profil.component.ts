import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { DeleteKursDialog } from './../../dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialog } from './../../dialogs/delete-paarorende/delete-paarorende.component';
import { Administratorer } from '../../models/Administratorer';
import { AuthorizationService } from '../../services/authorization.service';
import { BrukerService } from '../../services/bruker.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-profil',
    templateUrl: './profil.component.html',
    styleUrls: ['./profil.component.scss']
})
export class ProfilComponent implements OnInit {
    
    
    administrator: Administratorer = null;
    constructor(
        private bs: BrukerService,
        private as: AuthorizationService,
        private router: Router,
        private snackBar: MdSnackBar
    ) { }

    ngOnInit() {
        this.as.bruker.subscribe(
            result => {
                this.administrator = result;
            });
    }

    saveAdministrator() {
        let result = this.bs.updateAdministrator(this.administrator);
        if (result) {
            let snackBarRef = this.snackBar.open('Brukeren er oppdatert');
            setTimeout(function () {
                snackBarRef.dismiss();
            }, 2000);
        }
    }

    changePassword() {

    }
}