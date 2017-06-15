import { Component, OnInit } from '@angular/core';
import { MdDialog } from '@angular/material';
import { DeleteKursDialog } from './../../dialogs/delete-kurs/delete-kurs.component';
import { KursService } from './../../services/kurs.service';  
import { Kurs } from './../../models/kurs'; 
import { Router } from '@angular/router'; 


@Component({
  selector: 'app-kurs',
  templateUrl: './kurs.component.html',
  styleUrls: ['./kurs.component.scss']
})
export class KursComponent implements OnInit {
  kurs: Kurs[] = []; 
  selectedKurs: Kurs = null; 

  constructor(
    public dialog: MdDialog,
    private router: Router, 
    private ks: KursService
  ) { }

  ngOnInit() {
    this.ks.getAllKurs(); 
    this.ks.kurs.subscribe(result =>{
      this.kurs = result; 
    })
  }

  newKurs(){
    this.router.navigate(['/frame/new-course']); 
  }

  editKurs(kurs:Kurs){
    this.ks.selectKurs(kurs);
    this.router.navigate(['frame/edit-course']); 

  }
  openDeleteCourseDialog(course: any) {
    let dialogRef = this.dialog.open(DeleteKursDialog, {
      data: course
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {};
    });

  }
}
