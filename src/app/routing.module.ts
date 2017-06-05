import { NgModule, OnInit } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { CoursesComponent } from './components/courses/courses.component';
import { GroupsComponent } from './components/groups/groups.component';
import { PersonelComponent } from './components/personel/personel.component';
import { EditPersonComponent } from './components/personel/edit-person/edit-person.component'; 
import { NewContactComponent } from './components/personel/edit-person/new-contact/new-contact.component';
import { EditContactComponent } from './components/personel/edit-person/edit-contact/edit-contact.component';  
import { ProfileComponent } from './components/profile/profile.component';
import { FrameComponent } from './components/frame/frame.component';
const routes: Routes = [
    {
        path: '',
        redirectTo: '/login',
        pathMatch: 'full'
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'frame',
        component: FrameComponent,
        children: [
            {
                path: '',
                redirectTo: 'home',
                pathMatch: 'full'
            },
            {
                path: 'home',
                component: HomeComponent
            },
            {
                path: 'courses',
                component: CoursesComponent
            },
            {
                path: 'groups',
                component: GroupsComponent
            },
            {
                path: 'personel',
                component: PersonelComponent
            },
            {
                path: 'edit-person',
                component:EditPersonComponent
            }, 
            {
                path: 'new-contact',
                component:NewContactComponent
            },
            {
                path:'edit-contact',
                component:EditContactComponent
            },
            {
                path: 'profile',
                component: ProfileComponent
            }
        ]
    },

];


@NgModule({
    imports: [RouterModule.forRoot(routes)],
    providers: [],
    exports: [RouterModule]
})

export class RoutingModule {

}