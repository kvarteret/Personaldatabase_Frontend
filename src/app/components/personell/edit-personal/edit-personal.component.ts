import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { DeleteKursDialog } from './../../../dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialog } from './../../../dialogs/delete-paarorende/delete-paarorende.component';
import { DeleteInternkortDialog} from './../../../dialogs/delete-internkort/delete-internkort.component'; 
import { Personal } from './../../../models/personal';
import { Paarorende } from './../../../models/paarorende';
import { PersonalService } from './../../../services/personal.service';
import { Router } from '@angular/router';

@Component({
  selector: 'edit-personal',
  templateUrl: './edit-personal.component.html',
  styleUrls: ['./edit-personal.component.scss']
})

export class EditPersonalComponent implements OnInit {
  personal; 
  genderCheck: boolean = false;
  constructor(
    private ps: PersonalService,
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog
  ) {
  }

  ngOnInit() {
    this.ps.CheckForSelectedPersonal(); 
    this.ps.selectedPersonal.subscribe(result => {
      console.log('returverdi: ' + result); 
      this.personal = result; 
      this.checkForGender(this.personal);

    });
  }

  checkForGender(personal: Personal) {
    if (personal.kjonn === 'm') {
      this.genderCheck = true;
    }
  }
  deletePaarorende(paarorende: Paarorende) {
    console.log('her er pårørende: ' + paarorende); 
    this.ps.deletePaarorende(paarorende);
  }

  openDeletePaarorendeDialog(paarorende: Paarorende) {
    let dialogRef = this.dialog.open(DeletePaarorendeDialog, {
      data: paarorende
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.deletePaarorende(paarorende) };
    });
  }

  savePersonal() {
    let result = this.ps.updatePersonal(this.personal);
    if (result) {
      let snackBarRef = this.snackBar.open('Personalia til ' + this.personal.fornavn + ' ' + this.personal.etternavn + ' er lagret.');
      setTimeout(function () {
        snackBarRef.dismiss();
      }, 2000);
    }
    else {
      let snackBarRef = this.snackBar.open('Noe gikk gale! Prøv igjen senere.')
    }
  }

  addPaarorende() {
    this.router.navigate(['frame/new-contact']);
  }

  editPaarorende(paaroende: Paarorende) {
    this.ps.selectPaarorende(paaroende);
    this.router.navigate(['/frame/edit-contact']);
  }

  addInternkort(){
    this.router.navigate(['/frame/new-interncard']); 
  }

  editInternkort(internkort){
    this.ps.selectInternkort(internkort); 
    this.router.navigate(['/frame/edit-interncard']); 
  }

  openDeleteInternkortDialog(internkort){
      let dialogRef = this.dialog.open(DeleteInternkortDialog, {
      data: internkort
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.deleteInternkort(internkort) };
    });
  }
  deleteInternkort(internkort){
    this.ps.deleteInternkort(internkort); 

  }

  back() {
    this.router.navigate(['/frame/personel']);
  }

  _keyPress(event: any) {
    const pattern = /[0-9\+\-\ ]/;
    let string;
    let inputChar = String.fromCharCode(event.charCode);
    if (this.personal.postnummerid != undefined) { string = this.personal.postnummerid.toString(); }
    else { string = ''; }
      if (!pattern.test(inputChar)) {
        if (event.charCode == 0) {
          return;
        }
        else {
          event.preventDefault();
        }
      }
    }
}
