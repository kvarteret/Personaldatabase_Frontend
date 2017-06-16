import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Kurs } from './../../../models/kurs';
import { Router } from '@angular/router';
import { PersonalService } from './../../../services/personal.service';
import { GrupperService } from './../../../services/grupper.service';
import { KursService } from './../../../services/kurs.service';
import { Personal } from './../../../models/personal';
import { Historie } from './../../../models/historie';
import { Grupper } from './../../../models/grupper';
@Component({
    selector: 'edit-kurs',
    templateUrl: './edit-kurs.component.html',
    styleUrls: ['./edit-kurs.component.scss']
})

export class EditKursComponent implements OnInit {
    kurs: Kurs = new Kurs;
    personell: Personal[] = [];
    historie: Historie[] = [];
    grupper: Grupper[] = [];

    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private ks: KursService,
        private ps: PersonalService,
        private gs: GrupperService
    ) { }

    ngOnInit() {
        this.ks.CheckForSelectedKurs();
        this.ks.selectedKurs.subscribe(
            response => {
                this.kurs = response;
                this.getGrupper(this.kurs);
            });
    }

    getGrupper(kurs: Kurs) {
        this.ks.getAssociatedGrupper(kurs)
            .then(response => {
                this.grupper = response
            });
    }
    showGruppe(gruppe: Grupper) {
        this.gs.selectGruppe(gruppe);
        this.router.navigate(['frame/edit-group']);
    }

    addKurshistorikk() {
        this.router.navigate(['frame/add-kurshistorikk']);
    }

    back() {
        this.router.navigate(['frame/course']);
    }

    addKoblinger(){
        this.router.navigate(['/frame/add-gruppekoblinger']); 
    }
}

