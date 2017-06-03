import {Component, Inject} from '@angular/core';
import {MD_DIALOG_DATA} from '@angular/material';

@Component({
  selector: 'delete-contact-dialog',
  templateUrl: 'delete-contact.html',
  styleUrls: ['delete-contact.scss']
})

export class DeleteContactDialog {
  constructor(@Inject(MD_DIALOG_DATA) public data: any) { }
}