import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MdSnackBar } from '@angular/material';
import { Personal } from './../../../../models/personal';
import { Paarorende } from './../../../../models/paarorende';
import { PersonalService } from './../../../../services/personal.service';

@Component({
  selector: 'new-paarorende',
  templateUrl: './new-paarorende.component.html',
  styleUrls: ['./new-paarorende.component.scss']
})

export class NewPaarorendeComponent implements OnInit {
  personal: Personal = null;
  paarorende: Paarorende = {
    id_personal:null,
    navn: '',
    telefon:'', 
    opprettet: null
  };

  constructor(
    private ps: PersonalService,
    private router: Router,
    public snackBar: MdSnackBar
  ) { }

  ngOnInit() {
    this.ps.selectedPersonal.subscribe(result => {
      this.personal = result;
    });
  }

  createNewPaarorende() {
    let paarorende = this.paarorende; 
    if (paarorende.navn && paarorende.telefon) {
      let result = this.ps.addPaarorende(paarorende);
      if (result) {
        this.router.navigate(['frame/edit-person']); 
        let snackBarRef = this.snackBar.open(paarorende.navn + ' er lagt til som kontakt');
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
      if (!paarorende.navn) {
        let snackBarRef = this.snackBar.open("Feltet 'Navn' er ikke fylt ut.");
        setTimeout(function () {
          snackBarRef.dismiss();
        }, 2000);
      } else {
        let snackBarRef = this.snackBar.open("Feltet 'Telefonnummer' er ikky fylt ut.");
        setTimeout(function () {
          snackBarRef.dismiss();
        }, 2000);
      }

    }
  }

}
