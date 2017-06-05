import { Component, OnInit } from '@angular/core';
import { MdDatepicker, MdDialog, MdSnackBar } from '@angular/material';
import { Router } from '@angular/router'; 

import { PersonelService } from './../../services/personel.service';
import { Observable } from 'rxjs/Observable';
import { Person } from './../../models/person';

import { DeletePersonDialog } from './../../dialogs/delete-person/delete-person.component';


@Component({
    selector: 'app-personel',
    templateUrl: './personel.component.html',
    styleUrls: ['./personel.component.scss']
})
export class PersonelComponent implements OnInit {
    hasSearched: boolean = false;
    advancedOptions: boolean = false;
    personel: Person[] = null;


    groups = [
        { id: 1, name: 'Kvartene' },
        { id: 2, name: 'Skjenkerne' },
        { id: 3, name: 'Vaktene' }
    ];
    courses = [
        { id: 1, name: 'Skjenkekontroll' },
        { id: 2, name: 'Makt og Etikk' },
        { id: 3, name: 'Industrilakkering' }
    ];

    users = [
        { id: 1, name: 'Kristoffer Aalhus' },
        { id: 2, name: 'Simen Karlsen' },
        { id: 1, name: 'Joar Midtun' },
        { id: 1, name: 'Emil Pamer' },
    ];

    constructor(
        private router: Router, 
        private ps: PersonelService,
        public dialog: MdDialog,
        public snackBar: MdSnackBar
    ) { }


    ngOnInit() {
        this.ps.personel.subscribe(result => {
            this.personel = result;
        });

    }

    openAdvancedOptions() {
        this.advancedOptions = !this.advancedOptions;
    }

    search() {
        this.hasSearched = true;
    }

    openDeletePersonDialog(person: Person) {
        let dialogRef = this.dialog.open(DeletePersonDialog, {
            data: person
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) { this.deletePerson(person) };
        });
    }

    deletePerson(person) {
        let result = this.ps.DeletePerson(person);
        if (result) { this.openPersonDeletionSnackBar(person); }
        else { this.openPersonDeletionFailureSnackBar(person) }
    }

    openPersonDeletionSnackBar(person) {
        let snackBarRef = this.snackBar.open('Personalia til ' + person.firstName + " " + person.lastName + ' er slettet.');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);
    }

    openPersonDeletionFailureSnackBar(person) {
        let snackBarRef = this.snackBar.open('noe gikk gale! Prøv igjen senere');
        setTimeout(function () {
            snackBarRef.dismiss();
        }, 2000);

    }

    editPerson(person: Person){
        this.ps.selectPerson(person);
        this.router.navigate(['frame/edit-person']); 
    }

}
