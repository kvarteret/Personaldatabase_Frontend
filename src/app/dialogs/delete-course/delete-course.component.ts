import {Component, Inject} from '@angular/core';
import {MD_DIALOG_DATA} from '@angular/material';

@Component({
  selector: 'delete-course-dialog',
  templateUrl: 'delete-course.html',
  styleUrls: ['delete-course.scss']
})

export class DeleteCourseDialog {
  constructor(@Inject(MD_DIALOG_DATA) public data: any) { }
}