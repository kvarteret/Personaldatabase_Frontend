import { Injectable, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { Personal, PersonalKort, PersonalFil } from './../models/personal';
import { Paarorende } from './../models/paarorende';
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
        paarorende: Paarorende[],
        personalKort: PersonalKort[],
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

    paarorende: Observable<Paarorende[]>;
    private _paarorende: BehaviorSubject<Paarorende[]>;

    personalKort: Observable<PersonalKort[]>;
    private _personalKort: BehaviorSubject<PersonalKort[]>;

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
            paarorende: [],
            personalKort: [],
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

        this._paarorende = new BehaviorSubject<Paarorende[]>(null);
        this.paarorende = this._paarorende.asObservable();

        this._personalKort = new BehaviorSubject<PersonalKort[]>(null);
        this.personalKort = this._personalKort.asObservable();

        this._searchPersonell = new BehaviorSubject<Personal[]>(null);
        this.searchPersonell = this._personell.asObservable();

        this.CheckForSelectedPersonal();
    }

    getNyeFrivillige(): Promise<any> {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/GetAllNyFrivillig')
        .then(res => {
            if (res) {
                return res.json();
            } else {
                return null;
            }
        });
    }

    // Funksjonalitet for å hente og sette personell
    getPersonell(): Promise<Personal[]> {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/getall')
            .then(personell => {
                if (personell) {
                    this.setPersonell(personell.json());
                    return personell.json();
                } else {
                    return null;
                }
            });
    }

    setPersonell(personell: Personal[]) {
        this.dataStore.personell = personell;
        this._personell.next(Object.assign({}, this.dataStore).personell);
        sessionStorage.setItem(SessionConstants.AllPersonnel, JSON.stringify(this.dataStore.personell));
    };

    // Funksjonalitet for å hente/opprette/manipulere spesifikk personal.
    getPersonal(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/get/' + id)
            .then(response => {
                const personal = response.json();
                this.setPersonal(personal);
                this.getAllInternkort(this.dataStore.selectedPersonal);
                this.getAllPaarorende(this.dataStore.selectedPersonal);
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
            .then(response => {
                if (response.ok) {
                    this.setPersonal(personal);
                    const id = response.json();
                    this.getPersonal(id);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Person);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.Person);
                }
                return false;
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
            .then(response => {
                if (response.ok) {
                    this.updatePersonalInDataStore(personal);
                    this.getPersonal(personal.id);
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Person);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Person);
                }
                return false;
            });
    }

    private removePersonalFromDataStore(personal: Personal): void {
        for (let i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id === this.dataStore.personell[i].id) {
                this.dataStore.personell.splice(i, 1);
            }
        }
        this._personell.next(Object.assign({}, this.dataStore).personell);
    };

    removePersonal(personal: Personal): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/remove/' + personal.id)
            .then(response => {
                if (response.ok) {
                    this.removePersonalFromDataStore(personal);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Person);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Person);
                }
                return false;
            });
    }

    // Funksjonalitet for å hente/sette/oppdatere spesifikk pårørende.
    getAllPaarorende(personal: Personal) {
        return this.http.extendedGet(this.ss.baseUrl + 'paarorende/getall/' + personal.id)
            .then(result => {
                this.setPaarorende(result.json());
            });
    }

    private setPaarorende(paarorende: Paarorende[]): void {
        this.dataStore.paarorende = paarorende;
        this._paarorende.next(Object.assign({}, this.dataStore).paarorende);
        sessionStorage.setItem(SessionConstants.AllContacts, JSON.stringify(paarorende));
    }


    selectPaarorende(paarorende: Paarorende) {
        this.dataStore.selectedPaarorende = paarorende;
        this._selectedPaarorende.next(Object.assign({}, this.dataStore).selectedPaarorende);
        sessionStorage.setItem(SessionConstants.SelectedContact, JSON.stringify(paarorende));
    }

    addPaarorende(paarorende: Paarorende): Promise<boolean> {
        const body = JSON.stringify(paarorende);
        return this.http.jsonPost(this.ss.baseUrl + 'paarorende/add', body)
            .then(response => {
                if (response.ok) {
                    this.getAllPaarorende(this.dataStore.selectedPersonal);
                    this.selectPaarorende(paarorende);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.Contact);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.Contact);
                }
                return false;
            });
    }

    private updatePaarorendeInDataStore(paarorende: Paarorende): void {
        for (let i = 0; i < this.dataStore.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.paarorende[i].id) {
                this.dataStore.paarorende[i] = paarorende;
                this._paarorende.next(Object.assign({}, this.dataStore).paarorende);
            }
        }
    }

    updatePaarorende(paarorende: Paarorende): Promise<boolean> {
        const body = JSON.stringify(paarorende);
        return this.http.jsonPost(this.ss.baseUrl + 'paarorende/update', body)
            .then(response => {
                if (response.ok) {
                    this.updatePaarorendeInDataStore(paarorende);
                    this.snackBar.showUpdateSuccessFeedback(EntityNameConstants.Contact);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showUpdateFailureFeedback(EntityNameConstants.Contact);
                }
                return false;
            });
    }

    private deletePaarorendeFromDataStore(paarorende: Paarorende): void {
        for (let i = 0; i < this.dataStore.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.paarorende[i].id) {
                this.dataStore.paarorende.splice(i, 1);
                this._paarorende.next(Object.assign({}, this.dataStore).paarorende);
                return;
            }
        }
    }

    deletePaarorende(paarorende: Paarorende): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'paarorende/remove/' + paarorende.id)
            .then(response => {
                if (response.ok) {
                    this.deletePaarorendeFromDataStore(paarorende);
                    this.getAllPaarorende(this.dataStore.selectedPersonal);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.Contact);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.Contact);
                }
                return false;
            });
    }

    getAllInternkort(personal: Personal) {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/getallkort/' + personal.id)
            .then(internkort => {
                const decoded = internkort.json();
                this.setInternkort(decoded);
            });
    }


    setInternkort(internkort: PersonalKort[]) {
        this.dataStore.personalKort = internkort;
        this._personalKort.next(Object.assign({}, this.dataStore).personalKort);
        sessionStorage.setItem(SessionConstants.AllInternalCard, JSON.stringify(this.dataStore.personalKort));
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
            .then(response => {
                if (response.ok) {
                    this.getAllInternkort(this.dataStore.selectedPersonal);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.InternalCard);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.InternalCard);
                }
                return false;
            });
    }

    updateInternkort(internkort: PersonalKort): Promise<boolean> {
        const body = JSON.stringify(internkort);
        return this.http.jsonPost(this.ss.baseUrl + 'personal/updatekort', body)
            .then(response => {
                if (response.ok) {
                    this.getAllInternkort(this.dataStore.selectedPersonal);
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.InternalCard);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.InternalCard);
                }
                return false;
            });
    }

    private deleteInternkortFromDataStore(internkort: PersonalKort): void {
        for (let i = 0; i < this.dataStore.personalKort.length; i++) {
            if (internkort.id = this.dataStore.personalKort[i].id) {
                this.dataStore.personalKort.splice(i, 1);
                this._personalKort.next(Object.assign({}, this.dataStore).personalKort);
                return;
            }
        }
    }

    deleteInternkort(internkort: PersonalKort): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/removekort/' + internkort.id)
            .then(response => {
                if (response.ok) {
                    this.deleteInternkortFromDataStore(internkort);
                    this.getAllInternkort(this.dataStore.selectedPersonal);
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.InternalCard);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.InternalCard);
                }
                return false;
            });
    }

    private setSearchPersonell(sok: AvansertSok, searchPersonell: Personal[]) {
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
            .then(response => {
                if (response.ok && response.json()) {
                    this.setSearchPersonell(sok, response.json());
                    return response;
                }
            });
    }

    resetSearchPersonnel() {
        sessionStorage.removeItem(SessionConstants.SearchPersonnelP);
        sessionStorage.removeItem(SessionConstants.SearchPersonnelG);
        sessionStorage.removeItem(SessionConstants.SearchPersonnelC);
    }

    getAllGrupper() {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/getallgrupper/' + this.dataStore.selectedPersonal.id)
            .then(result => {
                return result.json();
            });
    }

    uploadProfileImg(file: File, personal: Personal): Promise<boolean> {
        return this.http.filePost(this.ss.baseUrl + 'personalbilde/upload/' + personal.id, file)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.File);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.File);
                }
                return false;
            });
    }

    getProfileImg(personal: Personal, thumb: boolean) {
        return this.http.extendedGet(this.ss.baseUrl + 'personalbilde/getbilde/' + personal.id + '/' + thumb);
    }

    getAllFilerForPersonal(personal: Personal) {
        return this.http.extendedGet(this.ss.baseUrl + 'personalfil/getallavailable/' + personal.id);
    }

    uploadFile(file: File, personalId: number): Promise<any> {
        return this.http.filePost(this.ss.baseUrl + 'personalfil/upload/' + personalId, file)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.File + '(e)');
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.File + '(e)');
                }
                return false;
            });
    }

    uploadFileToGruppe(file: File, personalId: number, gruppeId: number): Promise<boolean> {
        return this.http.filePost(this.ss.baseUrl + 'personalfil/uploadtogruppe/' + personalId + '/' + gruppeId, file)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showAddSuccessFeedback(EntityNameConstants.File + '(e)');
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showAddFailureFeedback(EntityNameConstants.File + '(e)');
                }
                return false;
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

    downloadFile(file: PersonalFil) {
        return this.http.fileDownload(this.ss.baseUrl + 'personalfil/getfile/' + file.id, file);
    }

    removeFil(fil: any): Promise<boolean> {
        return this.http.extendedGet(this.ss.baseUrl + 'personalfil/remove/' + fil.id)
            .then(response => {
                if (response.ok) {
                    this.snackBar.showDeleteSuccessFeedback(EntityNameConstants.File);
                    return true;
                }
            }).catch(error => {
                if (error.status >= 400) {
                    this.snackBar.showDeleteFailureFeedback(EntityNameConstants.File);
                }
                return false;
            });
    }
}
