import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MdSnackBar } from '@angular/material';
import { Person } from './../../../../models/person';
import { Contact } from './../../../../models/contact';
import { PersonelService } from './../../../../services/personel.service';

@Component({
  selector: 'new-contact',
  templateUrl: './new-contact.component.html',
  styleUrls: ['./new-contact.component.scss']
})

export class NewContactComponent implements OnInit {
  person: Person = null;
  contact: Contact = {
    name: '',
    phone: ''
  };

  constructor(
    private ps: PersonelService,
    private router: Router,
    public snackBar: MdSnackBar
  ) { }

  ngOnInit() {
    this.ps.selectedPerson.subscribe(result => {
      this.person = result;
    });
  }

  createNewContact() {
    let contact = this.contact; 
    if (contact.name && contact.phone) {
      let result = this.ps.addContact(contact);
      if (result) {
        this.router.navigate(['frame/edit-person'])
        let snackBarRef = this.snackBar.open(contact.name + ' er lagt til som kontakt');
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
      if (!contact.name) {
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
