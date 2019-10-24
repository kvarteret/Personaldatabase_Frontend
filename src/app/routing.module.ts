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
import { AddGruppeKoblingerComponent } from './components/grupper/add-gruppekoblinger/add-gruppekoblinger.component';
import { SemesterTransferComponent } from './components/grupper/semester-transfer/semester-transfer.component';
import { PasswordResetComponent } from './components/password-reset/password-reset.component';
import { AddPersonalhistorikkComponent } from './components/personell/edit-personal/add-personalhistorikk/add-personalhistorikk.component';
import { EditPersonalhistorikkComponent } from './components/personell/edit-personal/edit-personalhistorikk/edit-personalhistorikk.component';
import { NewVervComponent } from './components/grupper/gruppe-view/new-verv/new-verv.component';
import { EditVervComponent } from './components/grupper/gruppe-view/edit-verv/edit-verv.component';
import { AccessDeniedComponent } from 'app/components/access-denied/access-denied.component';

import { ActivityGuard } from './services/guards/activity.guard';
import { AdminGuard, GruppeadminGuard } from './services/guards/auth.guard';
import {
    DirectAccessGuards, GroupGuard, SemesterTransferGuard, GroupHistoryGuard, UserGuard, LoggedInGuard, PositionGuard, CourseGuard,
    InternalCardGuard, ContactGuard, PersonGuard
} from './services/guards/direct-access.guard';

import { RouteConstants } from 'app/constants';
import { NyeFrivilligeComponent } from './components/nye-frivillige/nye-frivillige.component';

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
                path: RouteConstants.NyeFrivillige,
                component: NyeFrivilligeComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.Personnel,
                component: PersonellComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.NewPerson,
                component: NewPersonalComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditPerson,
                component: EditPersonalComponent,
                canActivate: [ActivityGuard, PersonGuard]
            },
            {
                path: RouteConstants.NewContact,
                component: NewPaarorendeComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditContact,
                component: EditPaarorendeComponent,
                canActivate: [ActivityGuard, GruppeadminGuard, ContactGuard]
            },
            {
                path: RouteConstants.NewInternalCard,
                component: NewInternkortComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditInternalCard,
                component: EditInternkortComponent,
                canActivate: [ActivityGuard, GruppeadminGuard, InternalCardGuard]
            },
            {
                path: RouteConstants.NewPersonHistory,
                component: AddPersonalhistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditPersonHistory,
                component: EditPersonalhistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard, GroupHistoryGuard]
            },
            {
                path: RouteConstants.Courses,
                component: KursComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.CourseView,
                component: KursViewComponent,
                canActivate: [ActivityGuard, CourseGuard]
            },
            {
                path: RouteConstants.NewCourse,
                component: NewKursComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.EditCourse,
                component: EditKursInfoComponent,
                canActivate: [ActivityGuard, AdminGuard, CourseGuard]
            },
            {
                path: RouteConstants.Groups,
                component: GrupperComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.GroupView,
                component: GruppeViewComponent,
                canActivate: [ActivityGuard, GroupGuard]
            },
            {
                path: RouteConstants.NewGroup,
                component: NewGruppeComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.EditGroup,
                component: EditGruppeInfoComponent,
                canActivate: [ActivityGuard, GruppeadminGuard, GroupGuard]
            },
            {
                path: RouteConstants.GroupConnections,
                component: AddGruppeKoblingerComponent,
                canActivate: [ActivityGuard, AdminGuard, CourseGuard]
            },
            {
                path: RouteConstants.AddGroupHistory,
                component: AddGruppehistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard, GroupGuard]
            },
            {
                path: RouteConstants.EditGroupHistory,
                component: EditGruppeHistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard, GroupHistoryGuard]
            },
            {
                path: RouteConstants.SemesterTransfer,
                component: SemesterTransferComponent,
                canActivate: [ActivityGuard, GruppeadminGuard, SemesterTransferGuard]
            },
            {
                path: RouteConstants.AddCourseHistory,
                component: AddKurshistorikkComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.NewPosition,
                component: NewVervComponent,
                canActivate: [ActivityGuard, GruppeadminGuard]
            },
            {
                path: RouteConstants.EditPosition,
                component: EditVervComponent,
                canActivate: [ActivityGuard, GruppeadminGuard, PositionGuard]
            },
            {
                path: RouteConstants.Users,
                component: BrukereComponent,
                canActivate: [ActivityGuard]
            },
            {
                path: RouteConstants.UserView,
                component: ViewBrukerComponent,
                canActivate: [ActivityGuard, UserGuard]
            },
            {
                path: RouteConstants.AddUser,
                component: AddBrukerComponent,
                canActivate: [ActivityGuard, AdminGuard]
            },
            {
                path: RouteConstants.EditUserRestrictions,
                component: EditRestriksjonerComponent,
                canActivate: [ActivityGuard, AdminGuard, UserGuard]
            },
            {
                path: RouteConstants.Profile,
                component: ProfilComponent,
                canActivate: [ActivityGuard, LoggedInGuard]
            }
        ]
    },

];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    providers: [
        ActivityGuard,
        AdminGuard,
        GruppeadminGuard,
        ...DirectAccessGuards
    ],
    exports: [RouterModule]
})

export class RoutingModule { }
