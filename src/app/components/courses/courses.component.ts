import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { DeleteCourseDialog } from './../../dialogs/delete-course/delete-course.component';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.scss']
})
export class CoursesComponent implements OnInit {
  courses = [
    { id: 1, name: 'Skjenkekontroll' },
    { id: 2, name: 'Makt og Etikk' },
    { id: 3, name: 'Industrilakkering' }
  ]
  constructor(
    public dialog: MdDialog
  ) { }

  ngOnInit() {
  }

  deleteCourse(course: any) {
    for (var i = 0; i < this.courses.length; i++) {
      if (course.id === this.courses[i].id) {
        this.courses.splice(i, 1);
        //DELETE IN DATABASE
        return;
      }
    }
  }

  openDeleteCourseDialog(course: any) {
    let dialogRef = this.dialog.open(DeleteCourseDialog, {
      data: course
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.deleteCourse(course) };
    });

  }
}
