import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog } from '@angular/material';
import { DeleteKursDialog } from './../../../dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialog } from './../../../dialogs/delete-paarorende/delete-paarorende.component';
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
  personal: Personal = null;
  genderCheck: boolean = false;

  constructor(
    private ps: PersonalService,
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog
  ) { }

  ngOnInit() {
    this.ps.CheckForSelectedPersonal(); 
    this.ps.selectedPersonal.subscribe(result => {
      this.personal = result;
      this.personal.paarorende = []; 
      if (this.personal.kjonn == 'm') {
        this.genderCheck = true;
      }
    });
    console.log(this.genderCheck);  
  }


  deletePaarorende(paarorende: Paarorende) {
  //   for (var i = 0; i < this.personal.paarorende.length; i++) {
  //     if (paarorende === this.personal.paarorende[i]) {
  //       this.personal.paarorende.splice(i, 1);
  //       //DELETE IN DATABASE
  //       return;
  //     }
  //   }
  }

  openDeleteContactDialog(paaroende: Paarorende) {
    let dialogRef = this.dialog.open(DeletePaarorendeDialog, {
      data: paaroende
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.deletePaarorende(paaroende) };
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

  editPaarorende(paaroende: Paarorende){
    this.ps.selectPaarorende(paaroende);
    this.router.navigate(['/frame/edit-contact']);  
  }

  back(){
    this.router.navigate(['/frame/personel']); 
  }
}
