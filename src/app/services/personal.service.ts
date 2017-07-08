import { Injectable } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Headers, RequestOptions, Response, Jsonp, ResponseContentType } from '@angular/http';
import { Personal } from './../models/personal';
import { Paarorende } from './../models/paarorende';
import { PersonalKort } from './../models/personal_kort';
import { AvansertSok } from './../models/avansert_sok';
import { Verv } from './../models/verv';
import { Historie } from './../models/historie';
import { ServerService } from './server.service';
import { ExtendedHttpService } from './http.service';

import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';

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
        private ss: ServerService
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
        sessionStorage.setItem('Personell', JSON.stringify(this.dataStore.personell));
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
        sessionStorage.setItem('SelectedPersonal', JSON.stringify(this.dataStore.selectedPersonal));
    }

    CheckForSelectedPersonal() {
        const sessionPersonal = JSON.parse(sessionStorage.getItem('SelectedPersonal'));
        if (sessionPersonal != null) {
            this.dataStore.selectedPersonal = sessionPersonal;
            this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
        }
    }

    checkForSelectedPaarorende() {
        const sessionPaarorende = JSON.parse(sessionStorage.getItem('SelectedPersonal'));
        if (sessionPaarorende != null) {
            this.dataStore.selectedPaarorende = sessionPaarorende;
            this._selectedPaarorende.next(Object.assign({}, this.dataStore).selectedPaarorende);
        }
    }

    newPersonal(personal) {
        delete personal.paarorende;
        delete personal.id;
        delete personal.opprettet;
        this.setPersonal(personal);
        const body = JSON.stringify(personal);
        return this.http.jsonPost(this.ss.baseUrl + 'personal/add', body)
            .toPromise()
            .then(response => {
                const id = response.json();
                return this.getPersonal(id);
            });
    }

    updatePersonal(personal: Personal) {
        delete personal.opprettet;
        let result = false;
        for (let i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id === this.dataStore.personell[i].id) {
                this.dataStore.personell[i] = personal;
                this._personell.next(Object.assign(Object, this.dataStore).personell);
                this.updatePersonalBackend(personal);
                result = true;
                return result;
            }
        }
        return result;
    };

    updatePersonalBackend(personal: Personal) {
        const body = JSON.stringify(personal);
        this.http.jsonPost(this.ss.baseUrl + 'personal/update', body)
            .toPromise()
            .then(response => {
                this.getPersonal(personal.id);
            });
    }

    removePersonal(personal: Personal) {
        let result = false;
        for (let i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id === this.dataStore.personell[i].id) {
                this.dataStore.personell.splice(i - 1);
                this.removePersonalBackend(personal);
                result = true;
                return result;
            }
        }
        return result;
    };

    removePersonalBackend(personal: Personal) {
        this.http.extendedGet(this.ss.baseUrl + 'personal/remove/' + personal.id)
            .toPromise()
            .then(response => {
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
        sessionStorage.setItem('SelectedPaarorende', JSON.stringify(paarorende));
    }

    addPaarorende(paarorende: Paarorende) {
        this.selectPaarorende(paarorende);
        this.addPaarorendeBackend(paarorende)
            .then(response => {
            });
    }

    addPaarorendeBackend(paarorende: Paarorende): Promise<any> {
        const body = JSON.stringify(paarorende);
        return this.http.jsonPost(this.ss.baseUrl + 'paarorende/add', body)
            .toPromise()
            .then(result => {
                this.getAllPaarorende(this.dataStore.selectedPersonal);
            });
    }

    editPaarorende(paarorende: Paarorende) {
        for (let i = 0; i < this.dataStore.selectedPersonal.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.selectedPersonal.paarorende[i].id) {
                this.dataStore.selectedPersonal.paarorende[i] = paarorende;
                this.editPaarorendeBackend(paarorende);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                break;
            }
        }
    }

    editPaarorendeBackend(paarorende: Paarorende) {
        const body = JSON.stringify(paarorende);
        this.http.jsonPost(this.ss.baseUrl + 'paarorende/update', body)
            .toPromise()
            .then(response => {
            });
    }

    deletePaarorende(paarorende: Paarorende) {
        console.log(paarorende.id);
        for (let i = 0; i < this.dataStore.selectedPersonal.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.selectedPersonal.paarorende[i].id) {
                this.dataStore.selectedPersonal.paarorende.splice(i - 1);
                this.deletePaarorendeBackend(paarorende);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                break;
            }
        }
    }

    deletePaarorendeBackend(paarorende: Paarorende) {
        return this.http.extendedGet(this.ss.baseUrl + 'paarorende/remove/' + paarorende.id)
            .toPromise()
            .then(response => {
                this.getAllPaarorende(this.dataStore.selectedPersonal);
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
        sessionStorage.setItem('SelectedPersonal', JSON.stringify(this.dataStore.selectedPersonal));
    }

    selectInternkort(internkort: PersonalKort) {
        this.dataStore.selectedInternkort = internkort;
        this._selectedInternkort.next(Object.assign({}, this.dataStore).selectedInternkort);
        sessionStorage.setItem('SelectedInternkort', JSON.stringify(internkort));
    }

    checkForSelectedInternkort() {
        const sessionInternkort = JSON.parse(sessionStorage.getItem('SelectedInternkort'));
        if (sessionInternkort != null) {
            this.dataStore.selectedInternkort = sessionInternkort;
            this._selectedInternkort.next(Object.assign({}, this.dataStore).selectedInternkort);
        }
    }

    addInternkort(internkort: PersonalKort) {
        const body = JSON.stringify(internkort);
        return this.http.jsonPost(this.ss.baseUrl + 'personal/addkort', body)
            .toPromise()
            .then(response => {
                this.getAllInternkort(internkort.id_personal);
            });
    }

    updateInternkort(internkort: PersonalKort) {
        const body = JSON.stringify(internkort);
        return this.http.jsonPost(this.ss.baseUrl + 'personal/updatekort', body)
            .toPromise()
            .then(result => {
                return this.getAllInternkort(internkort.id_personal);
            });
    }

    deleteInternkort(internkort: PersonalKort) {
        for (let i = 0; i < this.dataStore.selectedPersonal.personal_kort.length; i++) {
            if (internkort.id = this.dataStore.selectedPersonal.personal_kort[i].id) {
                this.dataStore.selectedPersonal.personal_kort.splice(i - 1);
                this.deleteInternkortBackend(internkort);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                break;
            }
        }
    }

    deleteInternkortBackend(internkort: PersonalKort) {
        this.http.extendedGet(this.ss.baseUrl + 'personal/removekort/' + internkort.id)
            .toPromise()
            .then(response => {
                this.getAllInternkort(internkort.id_personal);
            });
    }

    getSearchPersonell(sok: AvansertSok) {
        const dp: DatePipe = new DatePipe('nl');
        if (!sok.fodselFor == null) { sok.fodselFor = dp.transform(sok.fodselFor, 'yyyy-MM-dd') + 'T00:00:01'; }
        if (!sok.fodselEtter == null) { sok.fodselEtter = dp.transform(sok.fodselEtter, 'yyyy-MM-dd') + 'T00:00:01'; }
        const body = JSON.stringify(sok);
        return this.http.jsonPost(this.ss.baseUrl + 'search/getsearchresults', body)
            .toPromise();
    }

    setSearchPersonell(searchPersonell) {
        this.dataStore.searchPersonell = searchPersonell;
        this._searchPersonell.next(Object.assign({}, this.dataStore).searchPersonell);
    };

    addVerv(verv: Verv) {
        const body = JSON.stringify(verv);
        return this.http.jsonPost(this.ss.baseUrl + 'verv/add', body)
            .toPromise();
    }

    updateVerv(verv: Verv) {
        const body = JSON.stringify(verv);
        return this.http.jsonPost(this.ss.baseUrl + 'verv/update', body)
            .toPromise();
    }

    getAllVerv() {
        return this.http.extendedGet(this.ss.baseUrl + 'verv/getall')
            .toPromise();
    }

    removeVerv(verv: Verv) {
        return this.http.extendedGet(this.ss.baseUrl + 'verv/remove/' + verv.id)
            .toPromise();
    }

    selectVerv(verv: Verv) {
        this.dataStore.selectedVerv = verv;
        this._selectedVerv.next(Object.assign({}, this.dataStore).selectedVerv);
        sessionStorage.setItem('SelectedVerv', JSON.stringify(this.dataStore.selectedVerv));
    }

    CheckForSelectedVerv() {
        const sessionVerv = JSON.parse(sessionStorage.getItem('SelectedVerv'));
        if (sessionVerv != null) {
            this.dataStore.selectedVerv = sessionVerv;
            this._selectedVerv.next(Object.assign({}, this.dataStore).selectedVerv);
        }
    }

    getAllGrupper() {
        return this.http.extendedGet(this.ss.baseUrl + 'personal/getallgrupper/' + this.dataStore.selectedPersonal.id)
            .toPromise()
            .then(result => {
                return result.json();
            });
    }

    GetAllHistorie() {
        return this.http.extendedGet(this.ss.baseUrl + 'historie/getallforpersonal' + this.dataStore.selectedPersonal.id)
            .toPromise();
    }

    selectHistorie(historie: Historie) {
        this.dataStore.selectedHistorie = historie;
        this._selectedHistorie.next(Object.assign({}, this.dataStore).selectedHistorie);
        sessionStorage.setItem('SelectedHistorie', JSON.stringify(this.dataStore.selectedHistorie));
    }

    uploadProfileImg(file: File, personal: Personal): Promise<any> {
        return this.http.filePost(this.ss.baseUrl + 'personalbilde/upload/' + personal.id, file)
            .toPromise();
    }

    getProfileImg(personal: Personal, thumb: boolean) {
        return this.http.extendedGet(this.ss.baseUrl + 'personalbilde/getbilde/' + personal.id + '/' + thumb)
            .toPromise();
    }

    getAllFilerForPersonal(personal: Personal) {
        return this.http.extendedGet(this.ss.baseUrl + 'personalfil/getallavailable/' + personal.id)
            .toPromise();
    }

    uploadFile(file: File, personal: Personal): Promise<any> {
        return this.http.filePost(this.ss.baseUrl + 'personalfil/upload/' + personal.id, file)
            .toPromise();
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

    removeFil(fil: any) {
        return this.http.extendedGet(this.ss.baseUrl + 'personalfil/remove/' + fil.id)
            .toPromise();
    }
}
