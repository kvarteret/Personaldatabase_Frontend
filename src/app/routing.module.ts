import { NgModule, OnInit } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { LoginComponent } from './components/login/login.component';
import { HjemComponent } from './components/hjem/hjem.component';
import { KursComponent } from './components/kurs/kurs.component';
import { GrupperComponent } from './components/grupper/grupper.component';
import { PersonellComponent } from './components/personell/personell.component';
import { NewPersonalComponent } from './components/personell/new-personal/new-personal.component'; 
import { EditPersonalComponent } from './components/personell/edit-personal/edit-personal.component'; 
import { NewPaarorendeComponent } from './components/personell/edit-personal/new-paarorende/new-paarorende.component';
import { EditPaarorendeComponent } from './components/personell/edit-personal/edit-paarorende/edit-paarorende.component';  
import { ProfilComponent } from './components/profil/profil.component';
import { BrukereComponent } from './components/brukere/brukere.component'; 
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
                redirectTo: 'hjem',
                pathMatch: 'full'
            },
            {
                path: 'hjem',
                component: HjemComponent
            },
            {
                path: 'courses',
                component: KursComponent
            },
            {
                path: 'groups',
                component: GrupperComponent
            },
            {
                path: 'personel',
                component: PersonellComponent
            },
            {
                path: 'edit-person',
                component:EditPersonalComponent
            }, 
            {
                path: 'new-person',
                component:NewPersonalComponent
            },
            {
                path: 'new-contact',
                component:NewPaarorendeComponent
            },
            {
                path:'edit-contact',
                component:EditPaarorendeComponent
            },
            {
                path: 'profile',
                component: ProfilComponent
            },
            {
                path: 'users',
                component: BrukereComponent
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