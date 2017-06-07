import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { DeleteKursDialog } from './../../dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialog } from './../../dialogs/delete-paarorende/delete-paarorende.component';
import { Administratorer } from '../../models/Administratorer';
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
        private router: Router,
    ) { }

    ngOnInit() {
        this.bs.selectedAdministrator.subscribe(result => {
            this.administrator = result;
        });
    }
}