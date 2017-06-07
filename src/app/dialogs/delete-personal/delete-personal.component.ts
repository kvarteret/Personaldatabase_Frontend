import {Component, Inject} from '@angular/core';
import {MD_DIALOG_DATA} from '@angular/material';

@Component({
  selector: 'delete-personal-dialog',
  templateUrl: 'delete-personal.html',
  styleUrls: ['delete-personal.scss']
})

export class DeletePersonalDialog {
  constructor(@Inject(MD_DIALOG_DATA) public data: any) { }
}