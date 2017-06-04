import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { DeleteGroupDialog } from './../../dialogs/delete-group/delete-group.component';

@Component({
  selector: 'app-groups',
  templateUrl: './groups.component.html',
  styleUrls: ['./groups.component.scss']
})
export class GroupsComponent implements OnInit {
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
    let dialogRef = this.dialog.open(DeleteGroupDialog, {
      data: course
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.deleteGroup(course) };
    });

  }


}
