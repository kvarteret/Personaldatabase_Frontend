import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
import {MaterialModule } from '@angular/material';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';

import { AppComponent } from './app.component';
import { RoutingModule } from  './routing.module'; 

import { MdButtonModule, MdCheckboxModule, MdSidenavModule, MdListModule,MdIconModule, 
         MdAutocompleteModule, MdDialogModule, MdSnackBarModule} from '@angular/material';
import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { PersonelComponent } from './components/personel/personel.component';
import { GroupsComponent } from './components/groups/groups.component';
import { CoursesComponent } from './components/courses/courses.component';
import { ProfileComponent } from './components/profile/profile.component';

import { DeleteCourseDialog } from './dialogs/delete-course/delete-course.component' 
import { DeleteContactDialog } from './dialogs/delete-contact/delete-contact.component'; 

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    HomeComponent,
    PersonelComponent,
    GroupsComponent,
    CoursesComponent,
    ProfileComponent,
    DeleteCourseDialog,
    DeleteContactDialog
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpModule,
    MaterialModule,
    MdButtonModule, MdCheckboxModule, MdSidenavModule, MdListModule, MdAutocompleteModule,
    BrowserAnimationsModule,MdDialogModule, MdSnackBarModule, 
    RoutingModule
  ],
  entryComponents:  [
    DeleteCourseDialog,
    DeleteContactDialog
  ], 
  providers: [],
  bootstrap: [AppComponent]
})

export class AppModule { }
