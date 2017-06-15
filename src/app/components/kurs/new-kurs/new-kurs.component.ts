import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Kurs } from './../../../models/kurs';
import { Grupper } from './../../../models/grupper';
import { Router } from '@angular/router';
import { KursService } from './../../../services/kurs.service';
import { GrupperService } from './../../../services/grupper.service';


@Component({
    selector: 'new-kurs',
    templateUrl: './new-kurs.component.html',
    styleUrls: ['./new-kurs.component.scss']
})

export class NewKursComponent implements OnInit {
    kurs: Kurs = new Kurs;
    grupper: Grupper[] = [];
    inactiveGrupper: Grupper[] = [];
    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private ks: KursService,
        private gs: GrupperService

    ) { }

    ngOnInit() {
        this.gs.getAllGrupper();
        this.gs.grupper.subscribe(result => {
            for (var i = 0; i < result.length; i++) {
                if (result[i].aktiv == true) {
                    this.grupper.push(result[i]);
                }
            }
            console.log(result);
        }); 
    }

    newGruppe() {
        this.ks.newKurs(this.kurs)
            .then(result => {
                this.router.navigate(['/frame/edit-course']);
            })
    }

    back() {
        this.router.navigate(['frame']);
    }

}
