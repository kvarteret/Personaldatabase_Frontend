import { NgModule, OnInit } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent } from './components/login/login.component';
import { HjemComponent } from './components/hjem/hjem.component';
import { KursComponent } from './components/kurs/kurs.component';
import { EditKursInfoComponent } from 'app/components/kurs/edit-kursinfo/edit-kursinfo.component';
import { KursViewComponent } from 'app/components/kurs/kurs-view/kurs-view.component';
import { NewKursComponent } from './components/kurs/new-kurs/new-kurs.component';
import { GrupperComponent } from './components/grupper/grupper.component';
import { GruppeViewComponent } from './components/grupper/gruppe-view/gruppe-view.component';
import { EditGruppeHistorikkComponent } from './components/grupper/edit-gruppehistorikk/edit-gruppehistorikk.component';
import { EditGruppeInfoComponent } from './components/grupper/edit-gruppeinfo/edit-gruppeinfo.component';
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
import { EditVervComponent } from './components/grupper/gruppe-view/edit-verv/edit-verv.component';
import { AccessDeniedComponent } from 'app/components/access-denied/access-denied.component';

import { ActivityGuard } from './services/guards/activity.guard';
import { AdminGuard, GruppeadminGuard } from './services/guards/auth.guard';
import { RouteConstants } from 'app/constants';

const routes: Routes = [
    {
        path: '',
        redirectTo: '/' + RouteConstants.Login,
        pathMatch: 'full'
    },
    {
        path: RouteConstants.AccessDenied,
        component: AccessDeniedComponent
    },
    {
        path: RouteConstants.Login,
        component: LoginComponent
    },
    {
        path: RouteConstants.PasswordReset,
        component: PasswordResetComponent
    },
    {
        path: RouteConstants.Frame,
        component: FrameComponent,
        children: [
            {
                path: '',
                redirectTo: RouteConstants.Home,
                pathMatch: 'full'
            },
            {
                path: RouteConstants.Home,
                component: HjemComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.Courses,
                component: KursComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.EditCourse,
                component: EditKursInfoComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.CourseView,
                component: KursViewComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.NewCourse,
                component: NewKursComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.Groups,
                component: GrupperComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.NewGroup,
                component: NewGruppeComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.GroupView,
                component: GruppeViewComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.NewPosition,
                component: NewVervComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditPosition,
                component: EditVervComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.GroupConnections,
                component: AddGruppeKoblingerComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.Personnel,
                component: PersonellComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.EditPerson,
                component: EditPersonalComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.NewPerson,
                component: NewPersonalComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.NewContact,
                component: NewPaarorendeComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditContact,
                component: EditPaarorendeComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.NewInternalCard,
                component: NewInternkortComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditInternalCard,
                component: EditInternkortComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.NewPersonHistory,
                component: AddPersonalhistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditPersonHistory,
                component: EditPersonalhistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.Profile,
                component: ProfilComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.Users,
                component: BrukereComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.AddUser,
                component: AddBrukerComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.UserView,
                component: ViewBrukerComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.EditUserRestrictions,
                component: EditRestriksjonerComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.AddGroupHistory,
                component: AddGruppehistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditGroupHistory,
                component: EditGruppeHistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditGroup,
                component: EditGruppeInfoComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path:  RouteConstants.AddCourseHistory,
                component: AddKurshistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path:  RouteConstants.SemesterTransfer,
                component: SemesterTransferComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            }
        ]
    },

];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    providers: [ActivityGuard, AdminGuard, GruppeadminGuard],
    exports: [RouterModule]
})

export class RoutingModule { }
