import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { DeleteGruppeDialog } from './../../dialogs/delete-gruppe/delete-gruppe.component';

@Component({
  selector: 'app-grupper',
  templateUrl: './grupper.component.html',
  styleUrls: ['./grupper.component.scss']
})
export class GrupperComponent implements OnInit {
  groups = [
    { id: 1, name: 'Kvartene' },
    { id: 2, name: 'Skjenkerne' },
    { id: 3, name: 'Vaktene' }
  ]
  constructor(
    public dialog: MdDialog
  ) { }

  ngOnInit() {
  }

  deleteGroup(course: any) {
    for (var i = 0; i < this.groups.length; i++) {
      if (course.id === this.groups[i].id) {
        this.groups.splice(i, 1);
        //DELETE IN DATABASE
        return;
      }
    }
  }

  openDeleteGroupDialog(course: any) {
    let dialogRef = this.dialog.open(DeleteGruppeDialog, {
      data: course
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.deleteGroup(course) };
    });

  }


}
