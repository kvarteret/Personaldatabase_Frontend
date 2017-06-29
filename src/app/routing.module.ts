import { NgModule, OnInit } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent } from './components/login/login.component';
import { HjemComponent } from './components/hjem/hjem.component';
import { KursComponent } from './components/kurs/kurs.component';
import { EditKursComponent } from './components/kurs/edit-kurs/edit-kurs.component';
import { NewKursComponent } from './components/kurs/new-kurs/new-kurs.component';
import { GrupperComponent } from './components/grupper/grupper.component';
import { GruppeViewComponent } from './components/grupper/gruppe-view/gruppe-view.component';
import { EditGruppeHistorikkComponent } from './components/grupper/edit-gruppe-historikk/edit-gruppe-historikk.component';
import { EditGruppeInfoComponent } from './components/grupper/edit-gruppe-info/edit-gruppe-info.component';
import { PersonellComponent } from './components/personell/personell.component';
import { NewPersonalComponent } from './components/personell/new-personal/new-personal.component';
import { EditPersonalComponent } from './components/personell/edit-personal/edit-personal.component';
import { NewPaarorendeComponent } from './components/personell/edit-personal/new-paarorende/new-paarorende.component';
import { EditPaarorendeComponent } from './components/personell/edit-personal/edit-paarorende/edit-paarorende.component';
import { NewInternkortComponent } from './components/personell/edit-personal/new-internkort/new-internkort.component';
import { EditInternkortComponent } from './components/personell/edit-personal/edit-internkort/edit-internkort.component';
import { ProfilComponent } from './components/profil/profil.component';
import { BrukereComponent } from './components/brukere/brukere.component';
import { AddBrukerComponent } from './components/brukere/add-bruker/add-bruker.component';
import { ViewBrukerComponent } from './components/brukere/view-bruker/view-bruker.component';
import { FrameComponent } from './components/frame/frame.component';
import { NewGruppeComponent } from './components/grupper/new-gruppe/new-gruppe.component';
import { EditRestriksjonerComponent } from './components/edit-restriksjoner/edit-restriksjoner.component';
import { AddGruppehistorikkComponent } from './components/grupper/add-gruppehistorikk/add-gruppehistorikk.component';
import { AddKurshistorikkComponent } from './components/kurs/add-kurshistorikk/add-kurshistorikk.component';
import { AddGruppeKoblingerComponent } from './components/kurs/add-gruppekoblinger/add-gruppekoblinger.component';
import { SemesterTransferComponent } from './components/grupper/semester-transfer/semester-transfer.component';
import { PasswordResetComponent } from './components/password-reset/password-reset.component';
import { AddPersonalhistorikkComponent } from './components/personell/edit-personal/add-personalhistorikk/add-personalhistorikk.component';
import { EditPersonalhistorikkComponent } from './components/personell/edit-personal/edit-personalhistorikk/edit-personalhistorikk.component';
import { NewVervComponent } from './components/grupper/gruppe-view/new-verv/new-verv.component';

import { AuthGuard } from './services/guards/auth.guard';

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
        path: 'password-reset',
        component: PasswordResetComponent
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
                component: KursComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'edit-course',
                component: EditKursComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'new-course',
                component: NewKursComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'groups',
                component: GrupperComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'new-group',
                component: NewGruppeComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'gruppe-view',
                component: GruppeViewComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'new-verv',
                component: NewVervComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'add-gruppekoblinger',
                component: AddGruppeKoblingerComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'personel',
                component: PersonellComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'edit-person',
                component: EditPersonalComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'new-person',
                component: NewPersonalComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'new-contact',
                component: NewPaarorendeComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'edit-contact',
                component: EditPaarorendeComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'new-interncard',
                component: NewInternkortComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'edit-interncard',
                component: EditInternkortComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'add-personalhistorikk',
                component: AddPersonalhistorikkComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'edit-personalhistorikk',
                component: EditPersonalhistorikkComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'profile',
                component: ProfilComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'users',
                component: BrukereComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'add-user',
                component: AddBrukerComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'view-user',
                component: ViewBrukerComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'edit-restriksjoner',
                component: EditRestriksjonerComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'add-gruppehistorikk',
                component: AddGruppehistorikkComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'edit-gruppe-historikk',
                component: EditGruppeHistorikkComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'edit-gruppe-info',
                component: EditGruppeInfoComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'add-kurshistorikk',
                component: AddKurshistorikkComponent,
                canActivate: [AuthGuard]
            },
            {
                path: 'semester-transfer',
                component: SemesterTransferComponent,
                canActivate: [AuthGuard]
            }
        ]
    },

];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    providers: [AuthGuard],
    exports: [RouterModule]
})

export class RoutingModule { }
