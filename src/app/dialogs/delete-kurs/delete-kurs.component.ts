import {Component, Inject} from '@angular/core';
import {MD_DIALOG_DATA} from '@angular/material';

@Component({
  selector: 'delete-kurs-dialog',
  templateUrl: 'delete-kurs.html',
  styleUrls: ['delete-kurs.scss']
})

export class DeleteKursDialog {
  constructor(@Inject(MD_DIALOG_DATA) public data: any) { }
}