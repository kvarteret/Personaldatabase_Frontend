import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { Verv } from './../../../../models/verv';
import { Grupper } from './../../../../models/grupper';
import { Router } from '@angular/router';
import { GrupperService } from './../../../../services/grupper.service';
import { VervService } from './../../../../services/verv.service';

@Component({
    selector: 'new-verv',
    templateUrl: './new-verv.component.html',
    styleUrls: ['./new-verv.component.scss']
})

export class NewVervComponent implements OnInit {
    verv: Verv = new Verv;
    gruppe: Grupper;

    constructor(
        private router: Router,
        public snackBar: MdSnackBar,
        public dialog: MdDialog,
        private gs: GrupperService,
        private vs:VervService

    ) { }

    ngOnInit() {
        this.gs.CheckForSelectedGruppe();
        this.gs.selectedGruppe.subscribe(response => {
            this.gruppe = response;
        });

    }

    newVerv() {
        if(this.verv.verv && this.verv.pingvinpoeng) {
             let obj = {
                 verv: this.verv.verv,
                 pingvinpoeng: this.verv.pingvinpoeng,
                 id_gruppe: this.gruppe.id
             };

             this.vs.addVerv(obj)
             .then(
                 response => {
                     this.snackBar.open('Vervet er lagt til', null, {
                         duration: 2000
                     });
                     this.router.navigate(['/frame/gruppe-view']); 
                 }
             )
        }

        else{
            this.snackBar.open('Noe gikk feil. Pingvinpoeng må være spesifisert [tall]', null, {
                duration: 2000
            }); 
        }

    }

    back() {
        this.router.navigate(['/frame/groups']);
    }

}
