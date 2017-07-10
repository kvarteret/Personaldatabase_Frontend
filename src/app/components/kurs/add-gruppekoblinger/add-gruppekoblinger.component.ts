
import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';

import { GrupperService } from './../../../services/grupper.service';
import { KursService } from './../../../services/kurs.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { Gruppe } from './../../../models/grupper';
import { Kurs } from './../../../models/kurs';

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
        private gs: GrupperService,
        private ks: KursService,
        private snackBar: SnackBarService
    ) { }

    ngOnInit() {
        this.ks.checkForSelectedKurs();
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
        this.snackBar.showCustomFeedback('Gruppekoblingen ble fjernet.');
    }

    openSuccessAdditionSnack() {
        this.snackBar.showCustomFeedback('Gruppekoblingen ble lagt til.');
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
