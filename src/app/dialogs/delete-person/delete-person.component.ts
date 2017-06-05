import {Component, Inject} from '@angular/core';
import {MD_DIALOG_DATA} from '@angular/material';

@Component({
  selector: 'delete-person-dialog',
  templateUrl: 'delete-person.html',
  styleUrls: ['delete-person.scss']
})

export class DeletePersonDialog {
  constructor(@Inject(MD_DIALOG_DATA) public data: any) { }
}