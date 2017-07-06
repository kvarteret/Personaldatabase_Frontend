
import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

import { PersonalService } from './../../../services/personal.service';
import { GrupperService } from './../../../services/grupper.service';
import { HistorieService } from './../../../services/historie.service';
import { KursService } from './../../../services/kurs.service';
import { Observable } from 'rxjs/Observable';
import { Personal } from './../../../models/personal';
import { Gruppe } from './../../../models/grupper';
import { Kurs } from './../../../models/kurs';
import { Historie } from './../../../models/historie';
import { Verv } from './../../../models/verv';

import { DeletePersonalDialogComponent } from './../../../dialogs/delete-personal/delete-personal.component';

@Component({
    selector: 'app-add-gruppekoblinger',
    templateUrl: './add-gruppekoblinger.component.html',
    styleUrls: ['./add-gruppekoblinger.component.scss']
})
export class AddGruppeKoblingerComponent implements OnInit {
    grupper: any[] = [];
    kurs: Kurs;
    selectedGrupper: Gruppe[] = [];
    associatedGrupper: Gruppe[] = [];

    constructor(
        private location: Location,
        private router: Router,
        private gs: GrupperService,
        private ks: KursService,
        public snackBar: MdSnackBar
    ) { }

    ngOnInit() {
        this.ks.CheckForSelectedKurs();
        this.ks.selectedKurs.subscribe(response => {
            this.kurs = response;
            this.getAssociated(this.kurs);
            this.gs.getAllGrupper();
            this.gs.grupper.subscribe(result => {
                this.sortGrupper(result);
                this.removeUnwanted();

            });
        });
    }

    getAssociated(kurs) {
        this.ks.getAssociatedGrupper(kurs)
            .then(response => {
                this.associatedGrupper = response;
                console.log('dette er kurset koblinger: ' + this.associatedGrupper);
            });
    }

    removeUnwanted() {
        const associated = this.associatedGrupper;
        for (let i = 0; i < associated.length; i++) {
            for (let k = 0; k < this.grupper.length; k++) {
                if (this.grupper[k].id === associated[i].id) {
                    this.grupper.splice(k, 1);
                }
            }
        }
    }

    popSelected(gruppe: Gruppe) {
        for (let i = 0; i < this.associatedGrupper.length; i++) {
            if (this.associatedGrupper[i] === gruppe) {
                this.gs.removeGruppeKurs(gruppe, this.kurs)
                    .then(response => {
                        this.openSuccessRemovalSnack();
                        this.associatedGrupper.splice(i, 1);
                        this.grupper.push(gruppe);
                    });
                break;
            }
        }
    }

    popRest(gruppe: Gruppe) {
        for (let i = 0; i < this.grupper.length; i++) {
            if (this.grupper[i] === gruppe) {
                this.openSuccessAdditionSnack();
                this.gs.addGruppeKurs(gruppe, this.kurs);
                this.grupper.splice(i, 1);
                this.associatedGrupper.push(gruppe);
            }
        }
    }

    sortGrupper(grupper) {
        this.grupper = [];
        for (let i = 0; i < grupper.length; i++) {
            if (grupper[i].aktiv) {
                this.grupper.push(grupper[i]);
            }
        }
        this.grupper.sort(function (a, b) {
            const nameA = a.navn.toLowerCase(), nameB = b.navn.toLowerCase();
            if (nameA < nameB) { return -1; }
            if (nameA > nameB) { return 1; }
            return 0;
        });
    }

    openSuccessRemovalSnack() {
        this.snackBar.open('Gruppekoblingen ble fjernet.', null, {
            duration: 2000
        });
    }

    openSuccessAdditionSnack() {
        this.snackBar.open('Gruppekoblingen ble lagt til.', null, {
            duration: 2000
        });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
