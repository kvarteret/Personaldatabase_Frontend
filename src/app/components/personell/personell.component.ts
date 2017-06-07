import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router'; 

import { PersonalService } from './../../services/personal.service';
import { Observable } from 'rxjs/Observable';
import { Personal } from './../../models/personal';

import { DeletePersonalDialog } from './../../dialogs/delete-personal/delete-personal.component';


@Component({
    selector: 'app-personell',
    templateUrl: './personell.component.html',
    styleUrls: ['./personell.component.scss']
})
export class PersonellComponent implements OnInit {
    hasSearched: boolean = false;
    advancedOptions: boolean = false;
    personell: Personal[] = null;

    constructor(
        private router: Router, 
        private ps: PersonalService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }


    ngOnInit() {
        this.ps.personell.subscribe(result => {
            this.personell = result;
            
        });
    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.hasSearched = true;
    }

    openDeletePersonalDialog(personal: Personal) {
        let dialogRef = this.dialog.open(DeletePersonalDialog, {
            data: personal
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deletePerson(personal) };
        });
    }

    deletePerson(personal: Personal) {
        let result = this.ps.removePersonal(personal);
        if (result) { this.openPersonalDeletionSnackBar(personal); }
        else { this.openPersonalDeletionFailureSnackBar(personal) }
    }

    openPersonalDeletionSnackBar(personal: Personal) {
        let snackBarRef = this.snackBar.open('Personalia til ' + personal.fornavn + " " + personal.etternavn + ' er slettet.');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);
    }

    openPersonalDeletionFailureSnackBar(personal: Personal) {
        let snackBarRef = this.snackBar.open('noe gikk gale! Prøv igjen senere');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);

    }

    editPersonal(personal: Personal){
        this.ps.selectPersonal(personal);
        this.router.navigate(['frame/edit-person']); 
    }

    newPersonal(){
        this.router.navigate(['frame/new-person']);
    }
}
