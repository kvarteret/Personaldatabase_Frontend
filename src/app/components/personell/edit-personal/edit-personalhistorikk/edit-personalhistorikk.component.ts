import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { Observable } from 'rxjs/Observable';

import { PersonalService } from '../../../../services/personal.service';
import { GrupperService } from '../../../../services/grupper.service';
import { HistorieService } from '../../../../services/historie.service';
import { VervService } from '../../../../services/verv.service';
import { AccountService } from '../../../../services/account.service';
import { Personal } from '../../../../models/personal';
import { Gruppe } from '../../../../models/grupper';
import { Kurs } from '../../../../models/kurs';
import { AvansertSok } from '../../../../models/avansert_sok';
import { Historie } from '../../../../models/historie';
import { Verv } from '../../../../models/verv';
import { PersonalHistorikkItem } from '../../../../models/personal_historikk_item';
import { DeletePersonalDialogComponent } from './../../../../dialogs/delete-personal/delete-personal.component';

@Component({
    selector: 'app-edit-personalhistorikk',
    templateUrl: './edit-personalhistorikk.component.html',
    styleUrls: ['./edit-personalhistorikk.component.scss']
})
export class EditPersonalhistorikkComponent implements OnInit {

    selectedPersonal: Personal;
    historie: Historie;
    selectedVerv: Verv = new Verv;
    verv: Verv[];
    signertKontrakt = false;

    constructor(
        private location: Location,
        private router: Router,
        private ps: PersonalService,
        private gs: GrupperService,
        private hs: HistorieService,
        private vs: VervService,
        private as: AccountService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }

    ngOnInit() {
        this.ps.CheckForSelectedPersonal();
        this.ps.selectedPersonal.subscribe(
            response => {
                this.selectedPersonal = response;
            });

        this.hs.checkForSelectedHistorie();
        this.hs.selectedHistorie.subscribe(
            response => {
                this.historie = response;
                console.log(this.historie);
                this.setSignertKontrakt(this.historie.signert_kontrakt);
                this.vs.getAllVervForGruppe(this.historie.id_gruppe)
                    .then(subResponse => {
                        this.verv = subResponse;
                        this.setSelectedVerv(this.historie.id_verv);
                    });
            });
    }

    getAllVervForGruppe(id: number) {
        this.vs.getAllVervForGruppe(id)
            .then(response => {
                this.verv = response;
                this.setSelectedVerv(this.historie.id_verv);
            });
    }

    setSelectedVerv(id: number) {
        for (let i = 0; i < this.verv.length; i++) {
            if (this.verv[i].id === id) {
                console.log('true' + this.verv[i].verv);
                this.selectVerv(this.verv[i]);
                return;
            }
        }
    }

    setSignertKontrakt(erSignert: boolean) {
        this.signertKontrakt = erSignert;
    }

    selectVerv(verv: Verv) {
        this.selectedVerv = verv;
    }

    toggleSignert() {
        this.signertKontrakt = !this.signertKontrakt;
    }

    editPersonalHistorie() {
        const obj = {
            id_verv: this.selectedVerv.id,
            signert_kontrakt: this.historie.signert_kontrakt,
        };
        this.hs.updateHistorie(obj)
            .then(response => {
                console.log(response);
            });
    }

    // NAVIGATION
    back() {
        this.location.back();
    }
}
