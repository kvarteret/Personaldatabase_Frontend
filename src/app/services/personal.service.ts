import { Injectable, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { Personal } from './../models/personal';
import { Paarorende } from './../models/paarorende';
import { PersonalKort } from './../models/personal_kort';
import { AvansertSok } from './../models/avansert_sok';
import { Verv } from './../models/verv';
import { Historie } from './../models/historie';
import { ServerService } from './server.service';
import { ExtendedHttpService } from './http.service';
import { SnackBarService } from 'app/services/snackbar.service';
import { SessionConstants, EntityNameConstants } from 'app/constants';
import { PersonellComponent } from 'app/components/personell/personell.component';
import { AddGruppehistorikkComponent } from 'app/components/grupper/add-gruppehistorikk/add-gruppehistorikk.component';
import { AddKurshistorikkComponent } from 'app/components/kurs/add-kurshistorikk/add-kurshistorikk.component';

@Injectable()
export class PersonalService {

    private dataStore: {
        selectedPersonal: Personal,
        selectedPaarorende: Paarorende,
        selectedInternkort: PersonalKort,
        selectedVerv: Verv,
        selectedHistorie: Historie,
        personell: Personal[],
        searchPersonell: Personal[],
    };

    selectedPersonal: Observable<Personal>;
    private _selectedPersonal: BehaviorSubject<Personal>;

    selectedPaarorende: Observable<Paarorende>;
    private _selectedPaarorende: BehaviorSubject<Paarorende>;

    selectedInternkort: Observable<PersonalKort>;
    private _selectedInternkort: BehaviorSubject<PersonalKort>;

    selectedVerv: Observable<Verv>;
    private _selectedVerv: BehaviorSubject<Verv>;

    selectedHistorie: Observable<Historie>;
    private _selectedHistorie: BehaviorSubject<Historie>;

    personell: Observable<Personal[]>;
    private _personell: BehaviorSubject<Personal[]>;

    searchPersonell: Observable<Personal[]>;
    private _searchPersonell: BehaviorSubject<Personal[]>;

    constructor(
        private http: ExtendedHttpService,
        private ss: ServerService,
        private snackBar: SnackBarService
    ) {
        this.dataStore = {
            selectedPersonal: null,
            selectedPaarorende: null,
            selectedInternkort: null,
            selectedVerv: null,
            selectedHistorie: null,
            personell: [],
            searchPersonell: []
        };

        this._selectedPersonal = new BehaviorSubject<Personal>(null);
        this.selectedPersonal = this._selectedPersonal.asObservable();

        this._selectedPaarorende = new BehaviorSubject<Paarorende>(null);
        this.selectedPaarorende = this._selectedPaarorende.asObservable();

        this._selectedInternkort = new BehaviorSubject<PersonalKort>(null);
        this.selectedInternkort = this._selectedInternkort.asObservable();

        this._selectedVerv = new BehaviorSubject<Verv>(null);
        this.selectedVerv = this._selectedVerv.asObservable();

        this._selectedHistorie = new BehaviorSubject<Historie>(null);
        this.selectedHistorie = this._selectedHistorie.asObservable();

        this._personell = new BehaviorSubject<Personal[]>(null);
        this.personell = this._personell.asObservable();

        this._searchPersonell = new BehaviorSubject<Personal[]>(null);
        this.searchPersonell = this._personell.asObservable();
    }

    // Funksjonalitet for å hente og sette personell
    getPersonell() {
        this.http.extendedGet(this.ss.baseUrl + 'personal/getall')
            .toPromise()
            .then(personell => {
                const decoded = personell.json();
                this.setPersonell(decoded);
            });
    }

    setPersonell(personell) {
        this.dataStore.personell = personell;
        this._personell.next(Object.assign({}, this.dataStore).personell);
        sessionStorage.setItem(SessionConstants.AllPersonnel, JSON.stringify(this.dataStore.personell));
    };

    // Funksjonalitet for å hente/opprette/manipulere spesifikk personal.
    getPersonal(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/get/' + id)
            .toPromise()
            .then(response => {
                const personal = response.json();
                this.setPersonal(personal);
                for (let i = 0; i < this.dataStore.personell.length; i++) {
                    if (personal.id === this.dataStore.personell[i].id) {
                        break;
                    }
                    if (i === this.dataStore.personell.length - 1) {
                        if (personal.id !== this.dataStore.selectedPersonal[i]) {
                            this.dataStore.personell.push(personal);
                            this._personell.next(Object.assign({}, this.dataStore).personell);
                        }
                    }
                }
                this.getAllInternkort(id);
                this.getAllPaarorende(this.dataStore.selectedPersonal);
            });
    }

    selectPersonal(personal: Personal): any {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/get/' + personal.id)
            .toPromise()
            .then(response => {
                const selectedPersonal = response.json();
                this.setPersonal(selectedPersonal);
                this.getAllInternkort(selectedPersonal.id);
            });
    }

    setPersonal(personal: Personal) {
        this.dataStore.selectedPersonal = personal;
        this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
        sessionStorage.setItem(SessionConstants.SelectedPerson, JSON.stringify(this.dataStore.selectedPersonal));
    }

    CheckForSelectedPersonal() {
        const sessionPersonal = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedPerson));
        if (sessionPersonal != null) {
            this.dataStore.selectedPersonal = sessionPersonal;
            this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
        }
    }

    checkForSelectedPaarorende() {
        const sessionPaarorende = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedContact));
        if (sessionPaarorende != null) {
            this.dataStore.selectedPaarorende = sessionPaarorende;
            this._selectedPaarorende.next(Object.assign({}, this.dataStore).selectedPaarorende);
        }
    }

    insertPersonal(personal): Promise<boolean> {
        delete personal.paarorende;
        delete personal.id;
        delete personal.opprettet;

        const body = JSON.stringify(personal);
        return this.http.jsonPost(this.ss.baseUrl + 'personal/add', body)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.setPersonal(personal);
                    const id = response.json();
                    this.getPersonal(id);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Person);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.Person);
            });
    }

    private updatePersonalInDataStore(personal: Personal): void {
        delete personal.opprettet;
        for (let i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id === this.dataStore.personell[i].id) {
                this.dataStore.personell[i] = personal;
                this._personell.next(Object.assign(Object, this.dataStore).personell);
            }
        }
    };

    updatePersonal(personal: Personal): Promise<boolean> {
        const body = JSON.stringify(personal);
        return this.http.jsonPost(this.ss.baseUrl + 'personal/update', body)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.updatePersonalInDataStore(personal);
                    this.getPersonal(personal.id);
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Person);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Person);
            });
    }

    private removePersonalFromDataStore(personal: Personal): void {
        for (let i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id === this.dataStore.personell[i].id) {
                this.dataStore.personell.splice(i - 1);
            }
        }
    };

    removePersonal(personal: Personal): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/remove/' + personal.id)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.removePersonalFromDataStore(personal);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Person);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Person);
            });
    }

    // Funksjonalitet for å hente/sette/oppdatere spesifikk pårørende.
    getAllPaarorende(personal: Personal) {
        return this.http.extendedGet(this.ss.baseUrl + 'paarorende/getall/' + personal.id)
            .toPromise()
            .then(result => {
                this.dataStore.selectedPersonal = personal;
                this.dataStore.selectedPersonal.paarorende = result.json();
                this.setPersonal(this.dataStore.selectedPersonal);
            });
    }

    selectPaarorende(paarorende: Paarorende) {
        this.dataStore.selectedPaarorende = paarorende;
        this._selectedPaarorende.next(Object.assign({}, this.dataStore).selectedPaarorende);
        sessionStorage.setItem(SessionConstants.SelectedContact, JSON.stringify(paarorende));
    }

    addPaarorende(paarorende: Paarorende): Promise<boolean> {
        const body = JSON.stringify(paarorende);
        return this.http.jsonPost(this.ss.baseUrl + 'paarorende/add', body)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.getAllPaarorende(this.dataStore.selectedPersonal);
                    this.selectPaarorende(paarorende);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Contact);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.Contact);
            });
    }

    private updatePaarorendeInDataStore(paarorende: Paarorende): void {
        for (let i = 0; i < this.dataStore.selectedPersonal.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.selectedPersonal.paarorende[i].id) {
                this.dataStore.selectedPersonal.paarorende[i] = paarorende;
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
            }
        }
    }

    updatePaarorende(paarorende: Paarorende): Promise<boolean> {
        const body = JSON.stringify(paarorende);
        return this.http.jsonPost(this.ss.baseUrl + 'paarorende/update', body)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.updatePaarorendeInDataStore(paarorende);
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Contact);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Contact);
            });
    }

    private deletePaarorendeFromDataStore(paarorende: Paarorende): void {
        for (let i = 0; i < this.dataStore.selectedPersonal.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.selectedPersonal.paarorende[i].id) {
                this.dataStore.selectedPersonal.paarorende.splice(i - 1);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                return;
            }
        }
    }

    deletePaarorende(paarorende: Paarorende): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'paarorende/remove/' + paarorende.id)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.deletePaarorendeFromDataStore(paarorende);
                    this.getAllPaarorende(this.dataStore.selectedPersonal);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Contact);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Contact);
            });
    }

    getAllInternkort(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/getallkort/' + id)
            .toPromise()
            .then(internkort => {
                const decoded = internkort.json();
                this.setInternkort(decoded);
                this.getAllPaarorende(this.dataStore.selectedPersonal);
            });
    }


    setInternkort(internkort: PersonalKort[]) {
        this.dataStore.selectedPersonal.personal_kort = internkort;
        this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
        sessionStorage.setItem(SessionConstants.SelectedPerson, JSON.stringify(this.dataStore.selectedPersonal));
    }

    selectInternkort(internkort: PersonalKort) {
        this.dataStore.selectedInternkort = internkort;
        this._selectedInternkort.next(Object.assign({}, this.dataStore).selectedInternkort);
        sessionStorage.setItem(SessionConstants.SelectedInternalCard, JSON.stringify(internkort));
    }

    checkForSelectedInternkort() {
        const sessionInternkort = JSON.parse(sessionStorage.getItem(SessionConstants.SelectedInternalCard));
        if (sessionInternkort != null) {
            this.dataStore.selectedInternkort = sessionInternkort;
            this._selectedInternkort.next(Object.assign({}, this.dataStore).selectedInternkort);
        }
    }

    addInternkort(internkort: PersonalKort): Promise<boolean> {
        const body = JSON.stringify(internkort);
        return this.http.jsonPost(this.ss.baseUrl + 'personal/addkort', body)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.getAllInternkort(internkort.id_personal);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.InternalCard);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.InternalCard);
            });
    }

    updateInternkort(internkort: PersonalKort): Promise<boolean> {
        const body = JSON.stringify(internkort);
        return this.http.jsonPost(this.ss.baseUrl + 'personal/updatekort', body)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.InternalCard);
                    this.getAllInternkort(internkort.id_personal);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.InternalCard);
            });
    }

    private deleteInternkortFromDataStore(internkort: PersonalKort): void {
        for (let i = 0; i < this.dataStore.selectedPersonal.personal_kort.length; i++) {
            if (internkort.id = this.dataStore.selectedPersonal.personal_kort[i].id) {
                this.dataStore.selectedPersonal.personal_kort.splice(i - 1);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                return;
            }
        }
    }

    deleteInternkort(internkort: PersonalKort): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/removekort/' + internkort.id)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.deleteInternkortFromDataStore(internkort);
                    this.getAllInternkort(internkort.id_personal);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.InternalCard);
                    return true;
                }
            }).catch(() => {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.InternalCard);
            });
    }

    private setSearchPersonell(sok: AvansertSok, searchPersonell) {
        sessionStorage.setItem(sok.sessionKey, JSON.stringify(sok));
        let searchPersonnelKey: string;
        switch (sok.sessionKey) {
            case SessionConstants.AdvancedSearchP:
                searchPersonnelKey = SessionConstants.SearchPersonnelP;
                break;
            case SessionConstants.AdvancedSearchG:
                searchPersonnelKey = SessionConstants.SearchPersonnelG;
                break;
            case SessionConstants.AdvancedSearchC:
                searchPersonnelKey = SessionConstants.SearchPersonnelC;
                break;
        }
        sessionStorage.setItem(searchPersonnelKey, JSON.stringify(searchPersonell));
    }

    getSearchPersonell(sok: AvansertSok) {
        const dp: DatePipe = new DatePipe('nl');
        if (!sok.fodselFor == null) { sok.fodselFor = dp.transform(sok.fodselFor, 'yyyy-MM-dd') + 'T00:00:01'; }
        if (!sok.fodselEtter == null) { sok.fodselEtter = dp.transform(sok.fodselEtter, 'yyyy-MM-dd') + 'T00:00:01'; }
        const body = JSON.stringify(sok);
        return this.http.jsonPost(this.ss.baseUrl + 'search/getsearchresults', body)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.setSearchPersonell(sok, response.json());
                    return response;
                }
            });
    }

    getAllGrupper() {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/getallgrupper/' + this.dataStore.selectedPersonal.id)
            .toPromise()
            .then(result => {
                return result.json();
            });
    }

    uploadProfileImg(file: File, personal: Personal): Promise<boolean> {
        return this.http.filePost(this.ss.baseUrl + 'personalbilde/upload/' + personal.id, file)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.File);
                }
            }).catch(() => {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.File);
            });
    }

    getProfileImg(personal: Personal, thumb: boolean) {
        return this.http.extendedGet(this.ss.baseUrl + 'personalbilde/getbilde/' + personal.id + '/' + thumb)
            .toPromise();
    }

    getAllFilerForPersonal(personal: Personal) {
        return this.http.extendedGet(this.ss.baseUrl + 'personalfil/getallavailable/' + personal.id)
            .toPromise();
    }

    uploadFile(file: File, personalId: number): Promise<any> {
        return this.http.filePost(this.ss.baseUrl + 'personalfil/upload/' + personalId, file)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.File + '(e)');
                }
            }).catch(() => {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.File + '(e)');
            });
    }

    uploadFileToGruppe(file: File, personalId: number, gruppeId: number): Promise<any> {
        return this.http.filePost(this.ss.baseUrl + 'personalfil/uploadtogruppe/' + personalId + '/' + gruppeId, file)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.File + '(e)');
                }
            }).catch(() => {
                this.snackBar.showAddFailureFeedback(EntityNameConstants.File + '(e)');
            });
    }

    previewPdf(filId: number) {
        const pdfSource = {
            url: this.ss.baseUrl + 'personalfil/getfile/' + filId,
            httpHeaders: { 'Authorization': this.http.getBearerToken() }
        };
        return pdfSource;
    }

    previewImage(filId: number) {
        return this.ss.baseUrl + 'personalfil/getfile/' + filId;
    }

    downloadFile(file: any) {
        return this.http.fileDownload(this.ss.baseUrl + 'personalfil/getfile/' + file.id, file);
    }

    removeFil(fil: any): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'personalfil/remove/' + fil.id)
            .toPromise()
            .then(response => {
                if (response.ok) {
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.File);
                }
            }).catch(() => {
                this.snackBar.showDeleteFailureFeedback(EntityNameConstants.File);
            });
    }
}
