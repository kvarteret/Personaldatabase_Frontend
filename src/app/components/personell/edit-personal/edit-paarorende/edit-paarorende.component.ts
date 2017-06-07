import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MdSnackBar } from '@angular/material';
import { Personal } from './../../../../models/personal';
import { Paarorende } from './../../../../models/paarorende';
import { PersonalService } from './../../../../services/personal.service';

@Component({
  selector: 'edit-paarorende',
  templateUrl: './edit-paarorende.component.html',
  styleUrls: ['./edit-paarorende.component.scss']
})

export class EditPaarorendeComponent implements OnInit {
  personal: Personal = null;
  paarorende: Paarorende = {
    navn: '',
    telefon: '',
    opprettet: null,
    id_personal: null
  }
  newPaarorende: Paarorende = {
    navn: '',
    telefon: '',
    opprettet: null,
    id_personal: null,
  }
  constructor(
    private ps: PersonalService,
    private router: Router,
    public snackBar: MdSnackBar
  ) { }

  ngOnInit() {
    this.ps.selectedPersonal.subscribe(result => {
      this.personal = result;
    });

    this.ps.selectedPaarorende.subscribe(result => {
      this.paarorende = result;
      this.newPaarorende.navn = this.paarorende.navn;
      this.newPaarorende.telefon = this.paarorende.telefon;
    });
  }

  editContact() {
    if (this.newPaarorende.navn && this.newPaarorende.telefon) {
      let result = this.ps.editPaarorende(this.paarorende, this.newPaarorende)
      if (result) {
        this.router.navigate(['frame/edit-person'])
        let snackBarRef = this.snackBar.open(this.newPaarorende.navn + ' er endret');
        setTimeout(function () {
          snackBarRef.dismiss();
        }, 2000);
      }
      else {
        let snackBarRef = this.snackBar.open('Noe gikk gale! Prøv igjen senere');
        setTimeout(function () {
          snackBarRef.dismiss();
        }, 2000);
      }
    }
    else {
      if (!this.newPaarorende.navn) {
        let snackBarRef = this.snackBar.open("Feltet 'Navn' er ikke fylt ut.");
        setTimeout(function () {
          snackBarRef.dismiss();
        }, 2000);
      }
      else {
        let snackBarRef = this.snackBar.open("Feltet 'Telefonnummer' er ikky fylt ut.");
        setTimeout(function () {
          snackBarRef.dismiss();
        }, 2000);
      }
    }
  }
}
