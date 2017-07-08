import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpModule, XHRBackend, RequestOptions, Http } from '@angular/http';
import { MaterialModule, MdNativeDateModule } from '@angular/material';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { PdfViewerComponent } from 'ng2-pdf-viewer';

import { AppComponent } from './app.component';
import { Router } from '@angular/router';
import { RoutingModule } from './routing.module';
import {
    MdButtonModule, MdCheckboxModule, MdSidenavModule, MdListModule, MdIconModule,
    MdAutocompleteModule, MdDialogModule, MdSnackBarModule, MdProgressSpinnerModule,
    MdDatepickerModule, MdSelectModule, MdGridListModule, MdSnackBar
} from '@angular/material';

import { FrameComponent } from './components/frame/frame.component';
import { AccessDeniedComponent } from './components/access-denied/access-denied.component';
import { LoginComponent } from './components/login/login.component';
import { HjemComponent } from './components/hjem/hjem.component';
import { PersonellComponent } from './components/personell/personell.component';
import { EditPersonalComponent } from './components/personell/edit-personal/edit-personal.component';
import { NewPersonalComponent } from './components/personell/new-personal/new-personal.component';
import { NewPaarorendeComponent } from './components/personell/edit-personal/new-paarorende/new-paarorende.component';
import { EditPaarorendeComponent } from './components/personell/edit-personal/edit-paarorende/edit-paarorende.component';
import { NewInternkortComponent } from './components/personell/edit-personal/new-internkort/new-internkort.component';
import { EditInternkortComponent } from './components/personell/edit-personal/edit-internkort/edit-internkort.component';
import { GrupperComponent } from './components/grupper/grupper.component';
import { GruppeViewComponent } from './components/grupper/gruppe-view/gruppe-view.component';
import { EditGruppeHistorikkComponent } from './components/grupper/edit-gruppehistorikk/edit-gruppehistorikk.component';
import { EditGruppeInfoComponent } from './components/grupper/edit-gruppeinfo/edit-gruppeinfo.component';
import { NewGruppeComponent } from './components/grupper/new-gruppe/new-gruppe.component';
import { KursComponent } from './components/kurs/kurs.component';
import { NewKursComponent } from './components/kurs/new-kurs/new-kurs.component';
import { KursViewComponent } from './components/kurs/kurs-view/kurs-view.component';
import { EditKursInfoComponent } from './components/kurs/edit-kursinfo/edit-kursinfo.component';
import { ProfilComponent } from './components/profil/profil.component';
import { BrukereComponent } from './components/brukere/brukere.component';
import { AddBrukerComponent } from './components/brukere/add-bruker/add-bruker.component';
import { ViewBrukerComponent } from './components/brukere/view-bruker/view-bruker.component';
import { EditRestriksjonerComponent } from './components/edit-restriksjoner/edit-restriksjoner.component';
import { AddGruppehistorikkComponent } from './components/grupper/add-gruppehistorikk/add-gruppehistorikk.component';
import { AddKurshistorikkComponent } from './components/kurs/add-kurshistorikk/add-kurshistorikk.component';
import { PasswordResetComponent } from './components/password-reset/password-reset.component';
import { AddGruppeKoblingerComponent } from './components/kurs/add-gruppekoblinger/add-gruppekoblinger.component';
import { SemesterTransferComponent } from './components/grupper/semester-transfer/semester-transfer.component';
import { AddPersonalhistorikkComponent } from './components/personell/edit-personal/add-personalhistorikk/add-personalhistorikk.component';
import { EditPersonalhistorikkComponent } from './components/personell/edit-personal/edit-personalhistorikk/edit-personalhistorikk.component';
import { NewVervComponent } from './components/grupper/gruppe-view/new-verv/new-verv.component';
import { EditVervComponent } from './components/grupper/gruppe-view/edit-verv/edit-verv.component';
import { ServerService } from './services/server.service';
import { PersonalService } from './services/personal.service';
import { GrupperService } from './services/grupper.service';
import { AccountService } from './services/account.service';
import { HistorieService } from './services/historie.service';
import { KursService } from './services/kurs.service';
import { VervService } from './services/verv.service';
import { ScreenService } from './services/screen.service';
import { ExtendedHttpService } from 'app/services/http.service';

import { StatusPipe } from './pipes/status-pipe';
import { SecurePipe } from 'app/pipes/secure-pipe';

import { DeleteKursDialogComponent } from './dialogs/delete-kurs/delete-kurs.component';
import { DeletePaarorendeDialogComponent } from './dialogs/delete-paarorende/delete-paarorende.component';
import { DeleteGruppeDialogComponent } from './dialogs/delete-gruppe/delete-gruppe.component';
import { DeletePersonalDialogComponent } from './dialogs/delete-personal/delete-personal.component';
import { DeleteInternkortDialogComponent } from './dialogs/delete-internkort/delete-internkort.component';
import { DeleteAccountDialogComponent } from './dialogs/delete-account/delete-account.component';
import { DeleteFilDialogComponent } from 'app/dialogs/delete-fil/delete-fil.component';

@NgModule({
    declarations: [
        AppComponent,
        FrameComponent,
        AccessDeniedComponent,
        LoginComponent,
        PasswordResetComponent,
        HjemComponent,
        PersonellComponent,
        EditPersonalComponent,
        NewPersonalComponent,
        NewPaarorendeComponent,
        EditPaarorendeComponent,
        NewInternkortComponent,
        EditInternkortComponent,
        AddPersonalhistorikkComponent,
        EditPersonalhistorikkComponent,
        GrupperComponent,
        GruppeViewComponent,
        EditGruppeHistorikkComponent,
        EditGruppeInfoComponent,
        NewGruppeComponent,
        KursComponent,
        NewKursComponent,
        EditKursInfoComponent,
        KursViewComponent,
        ProfilComponent,
        BrukereComponent,
        AddBrukerComponent,
        ViewBrukerComponent,
        EditRestriksjonerComponent,
        AddGruppehistorikkComponent,
        NewVervComponent,
        EditVervComponent,
        DeleteKursDialogComponent,
        DeletePaarorendeDialogComponent,
        DeleteGruppeDialogComponent,
        DeletePersonalDialogComponent,
        DeleteInternkortDialogComponent,
        DeleteAccountDialogComponent,
        DeleteFilDialogComponent,
        AddGruppehistorikkComponent,
        AddGruppeKoblingerComponent,
        AddKurshistorikkComponent,
        SemesterTransferComponent,
        PdfViewerComponent,
        StatusPipe,
        SecurePipe
    ],
    imports: [
        RoutingModule,
        MdNativeDateModule,
        BrowserModule,
        FormsModule,
        HttpModule,
        MaterialModule,
        MdButtonModule, MdCheckboxModule, MdSidenavModule, MdListModule, MdAutocompleteModule,
        BrowserAnimationsModule, MdDialogModule, MdSnackBarModule, MdProgressSpinnerModule,
        MdDatepickerModule, MdSelectModule, MdGridListModule
    ],
    entryComponents: [
        DeleteKursDialogComponent,
        DeletePaarorendeDialogComponent,
        DeleteGruppeDialogComponent,
        DeletePersonalDialogComponent,
        DeleteInternkortDialogComponent,
        DeleteAccountDialogComponent,
        DeleteFilDialogComponent
    ],
    providers: [
        PersonalService,
        GrupperService,
        AccountService,
        HistorieService,
        ServerService,
        KursService,
        VervService,
        ScreenService,
        StatusPipe,
        {
            provide: ExtendedHttpService,
            useFactory: httpServiceFactory,
            deps: [XHRBackend, RequestOptions, Router, MdSnackBar]
        },
        [{ provide: LocationStrategy, useClass: HashLocationStrategy }]
    ],
    bootstrap: [AppComponent]
})

export class AppModule { }

export function httpServiceFactory(backend: XHRBackend, options: RequestOptions, router: Router, snackBar: MdSnackBar) {
    return new ExtendedHttpService(backend, options, router, snackBar);
};
