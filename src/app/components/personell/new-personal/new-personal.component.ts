import { Component, OnInit } from '@angular/core';
import { MdSnackBar, MdDialog, MdDatepicker } from '@angular/material';
import { DeleteKursDialog } from './../../../dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialog } from './../../../dialogs/delete-paarorende/delete-paarorende.component';
import { Personal } from './../../../models/personal';
import { Paarorende } from './../../../models/paarorende';
import { PersonalService } from './../../../services/personal.service';
import { Router } from '@angular/router';

@Component({
  selector: 'new-personal',
  templateUrl: './new-personal.component.html',
  styleUrls: ['./new-personal.component.scss']
})

export class NewPersonalComponent implements OnInit {
  personal: Personal;
  gender: string = "u";

  constructor(
    private ps: PersonalService,
    private router: Router,
    public snackBar: MdSnackBar,
    public dialog: MdDialog
  ) { }

  ngOnInit() {
    this.personal = new Personal();
  }

  newPersonal() {
    this.personal.kjonn = this.gender;
    let result = this.ps.newPersonal(this.personal)
      .then(response => {
        this.router.navigate(['frame/edit-person']);

      })
    let snackBarRef = this.snackBar.open('Personalia til ' + this.personal.fornavn + ' ' + this.personal.etternavn + ' er lagret.');
    setTimeout(function () {
      snackBarRef.dismiss();
    }, 2000);

  }

  back() {
    this.router.navigate(['frame/personel']);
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

