import {Component, Inject} from '@angular/core';
import {MD_DIALOG_DATA} from '@angular/material';

@Component({
  selector: 'delete-internkort-dialog',
  templateUrl: 'delete-internkort.html',
  styleUrls: ['delete-internkort.scss']
})

export class DeleteInternkortDialog {
  constructor(@Inject(MD_DIALOG_DATA) public data: any) { }
}