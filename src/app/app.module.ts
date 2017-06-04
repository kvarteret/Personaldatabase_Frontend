import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
import {MaterialModule } from '@angular/material';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';

import { AppComponent } from './app.component';
import { RoutingModule } from  './routing.module'; 

import { MdButtonModule, MdCheckboxModule, MdSidenavModule, MdListModule,MdIconModule, 
         MdAutocompleteModule, MdDialogModule, MdSnackBarModule, MdProgressSpinnerModule} from '@angular/material';

import { FrameComponent } from './components/frame/frame.component'; 
import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { PersonelComponent } from './components/personel/personel.component';
import { GroupsComponent } from './components/groups/groups.component';
import { CoursesComponent } from './components/courses/courses.component';
import { ProfileComponent } from './components/profile/profile.component';

import { DeleteCourseDialog } from './dialogs/delete-course/delete-course.component' 
import { DeleteContactDialog } from './dialogs/delete-contact/delete-contact.component'; 
import { DeleteGroupDialog } from './dialogs/delete-group/delete-group.component'; 

@NgModule({
  declarations: [
    AppComponent,
    FrameComponent, 
    LoginComponent,
    HomeComponent,
    PersonelComponent,
    GroupsComponent,
    CoursesComponent,
    ProfileComponent,
    DeleteCourseDialog,
    DeleteContactDialog,
    DeleteGroupDialog
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpModule,
    MaterialModule,
    MdButtonModule, MdCheckboxModule, MdSidenavModule, MdListModule, MdAutocompleteModule,
    BrowserAnimationsModule,MdDialogModule, MdSnackBarModule,MdProgressSpinnerModule,
    RoutingModule
  ],
  entryComponents:  [
    DeleteCourseDialog,
    DeleteContactDialog,
    DeleteGroupDialog
  ], 
  providers: [],
  bootstrap: [AppComponent]
})

export class AppModule { }
