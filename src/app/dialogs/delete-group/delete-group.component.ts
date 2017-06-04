import {Component, Inject} from '@angular/core';
import {MD_DIALOG_DATA} from '@angular/material';

@Component({
  selector: 'delete-group-dialog',
  templateUrl: 'delete-group.html',
  styleUrls: ['delete-group.scss']
})

export class DeleteGroupDialog {
  constructor(@Inject(MD_DIALOG_DATA) public data: any) { }
}