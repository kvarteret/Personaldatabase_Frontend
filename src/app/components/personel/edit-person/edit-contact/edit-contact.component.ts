import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MdSnackBar } from '@angular/material';
import { Person } from './../../../../models/person';
import { Contact } from './../../../../models/contact';
import { PersonelService } from './../../../../services/personel.service';

@Component({
  selector: 'edit-contact',
  templateUrl: './edit-contact.component.html',
  styleUrls: ['./edit-contact.component.scss']
})

export class EditContactComponent implements OnInit {
  person: Person = null;
  contact: Contact = {
    name: '',
    phone: ''
  }
  newContact: Contact = {
    name: '',
    phone: ''
  }
  constructor(
    private ps: PersonelService,
    private router: Router,
    public snackBar: MdSnackBar
  ) { }

  ngOnInit() {
    this.ps.selectedPerson.subscribe(result => {
      this.person = result;
    });

    this.ps.selectedContact.subscribe(result => {
      this.contact = result;
      this.newContact.name = this.contact.name;
      this.newContact.phone = this.contact.phone; 
    });
  }

  editContact() {
    if (this.newContact.name && this.newContact.phone) {
      let result = this.ps.editContact(this.contact, this.newContact)
      if (result) {
        this.router.navigate(['frame/edit-person'])
        let snackBarRef = this.snackBar.open(this.newContact.name + ' er endret');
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
      if (!this.newContact.name) {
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
