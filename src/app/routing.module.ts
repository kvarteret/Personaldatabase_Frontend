import { NgModule, OnInit } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { CoursesComponent } from './components/courses/courses.component';
import { GroupsComponent } from './components/groups/groups.component';
import { PersonelComponent } from './components/personel/personel.component';
import { ProfileComponent } from './components/profile/profile.component';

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
        path: 'profile',
        component: ProfileComponent
    }

]; 


@NgModule({
    imports: [RouterModule.forRoot(routes)],
    providers: [],
	exports: [RouterModule]
})

export class RoutingModule {

}