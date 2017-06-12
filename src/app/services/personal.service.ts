import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Personal } from './../models/personal';
import { Paarorende } from './../models/paarorende';
import { Personal_kort } from './../models/personal_kort';
import { Avansert_sok} from './../models/avansert_sok';

@Injectable()
export class PersonalService {
    private headers = new Headers({ 'Content-Type': 'application/json' });
    private options = new RequestOptions({ headers: this.headers });
    private server = 'http://localhost:5000/api/';

    private dataStore: {
        selectedPersonal: Personal,
        selectedPaarorende: Paarorende,
        selectedInternkort: Personal_kort,
        personell: Personal[],
        searchPersonell: Personal[],    
    }

    selectedPersonal: Observable<Personal>;
    private _selectedPersonal: BehaviorSubject<Personal>;

    selectedPaarorende: Observable<Paarorende>;
    private _selectedPaarorende: BehaviorSubject<Paarorende>;

    selectedInternkort: Observable<Personal_kort>;
    private _selectedInternkort: BehaviorSubject<Personal_kort>;

    personell: Observable<Personal[]>;
    private _personell: BehaviorSubject<Personal[]>;

    searchPersonell: Observable<Personal[]>;
    private _searchPersonell: BehaviorSubject<Personal[]>;


    constructor(
        private http: Http
    ) {
        this.dataStore = {
            selectedPersonal: null,
            selectedPaarorende: null,
            selectedInternkort: null,
            personell: [],
            searchPersonell: []
        }

        this._selectedPersonal = new BehaviorSubject<Personal>(null);
        this.selectedPersonal = this._selectedPersonal.asObservable();
        this._selectedPaarorende = new BehaviorSubject<Paarorende>(null);
        this.selectedPaarorende = this._selectedPaarorende.asObservable();
        this._personell = new BehaviorSubject<Personal[]>(null);
        this.personell = this._personell.asObservable();
        this._selectedInternkort = new BehaviorSubject<Personal_kort>(null);
        this._searchPersonell = new BehaviorSubject<Personal[]>(null);
        this.searchPersonell = this._personell.asObservable();
    }

    // Funksjonalitet for å hente og sette personell
    getPersonell() {
        this.http.get(this.server + 'personal/getall')
            .toPromise()
            .then(personell => {
                let decoded = personell.json();
                this.setPersonell(decoded);
            })
            .catch(error => {
                console.log(error);
            });
    }

    setPersonell(personell) {
        this.dataStore.personell = personell;
        this._personell.next(Object.assign({}, this.dataStore).personell);
        sessionStorage.setItem('Personell', JSON.stringify(this.dataStore.personell)); 
    };


    // Funksjonalitet for å hente/opprette/manipulere spesifikk personal.
    getPersonal(id: number) {
        return this.http.get(this.server + 'personal/get/' + id)
            .toPromise()
            .then(response => {
                let personal = response.json();
                this.dataStore.selectedPersonal = personal;
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                sessionStorage.setItem('selectedPersonal', JSON.stringify(this.dataStore.selectedPersonal)); 
                for (var i = 0; i < this.dataStore.personell.length; i++) {
                    if (personal.id == this.dataStore.personell[i].id) {
                        break;
                    }
                    else if (i == this.dataStore.personell.length - 1) {
                        if (personal.id != this.dataStore.selectedPersonal[i]) {
                            personal.fullt_navn = personal.fornavn + ' ' + personal.etternavn;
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
        return this.http.get(this.server + 'personal/get/' + personal.id)
            .toPromise()
            .then(response => {
                let personal = response.json();
                this.getAllInternkort(personal.id);
                this.dataStore.selectedPersonal = personal;
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                this.getAllPaarorende(personal);
            });
    }

    setPersonal(personal: Personal){
        this.dataStore.selectedPersonal = personal;
        this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal); 
    }
    CheckForSelectedPersonal() {
        var sessionPersonal = JSON.parse(sessionStorage.getItem("KvarteretSelectedPersonal"));
        if (sessionPersonal != null) {
            this.dataStore.selectedPersonal = sessionPersonal;
            this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
        }
    }

    checkForSelectedPaarorende() {
        var sessionPaarorende = JSON.parse(sessionStorage.getItem("KvarteretSelectedPersonal"));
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
        let body = "'" + JSON.stringify(personal) + "'";
        return this.http.post(this.server + 'personal/add', body, { headers: this.headers })
            .toPromise()
            .then(response => {
                let id = response.json();
                return this.getPersonal(id);
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    updatePersonal(personal: Personal) {
        delete personal.opprettet;
        personal.fullt_navn = personal.fornavn + ' ' + personal.etternavn;
        let result: boolean = false;
        console.log(personal);
        for (var i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id == this.dataStore.personell[i].id) {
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
        let body = "'" + JSON.stringify(personal) + "'";
        this.http.post(this.server + 'personal/update', body, this.options)
            .toPromise()
            .then(response => {
                this.getPersonal(personal.id)
            })
            .catch(error => {
                console.log('Error: ' + error);
            });
    }

    removePersonal(personal: Personal) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id == this.dataStore.personell[i].id) {
                this.dataStore.personell.splice(i-1);
                this.removePersonalBackend(personal);
                result = true;
                return result;
            }
        }
        return result;
    };

    removePersonalBackend(personal: Personal) {
        this.http.get(this.server + 'personal/remove/' + personal.id)
            .toPromise()
            .then(response => {
                console.log(response);
            })
            .catch(error => {
                console.log(error);
            })
    }

    // Funksjonalitet for å hente/sette/oppdatere spesifikk pårørende.
    getAllPaarorende(personal: Personal) {
        this.http.get(this.server + 'paarorende/getall/' + personal.id)
            .toPromise()
            .then(result => {
                this.dataStore.selectedPersonal = personal;
                this.dataStore.selectedPersonal.paarorende = result.json();
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                return;
            })
            .catch(error => {
                console.log(error);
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
            })
    }

    addPaarorendeBackend(paarorende: Paarorende): Promise<any> {
        delete paarorende.opprettet;
        let body = "'" + JSON.stringify(paarorende) + "'";
        return this.http.post(this.server + 'paarorende/add', body, this.options)
            .toPromise()
            .then(result => {
                this.getAllPaarorende(this.dataStore.selectedPersonal);
            })
    }

    editPaarorende(paarorende: Paarorende) {
        for (var i = 0; i < this.dataStore.selectedPersonal.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.selectedPersonal.paarorende[i].id) {
                this.dataStore.selectedPersonal.paarorende[i] = paarorende;
                this.editPaarorendeBackend(paarorende);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                break;
            }
        }
    }

    editPaarorendeBackend(paarorende: Paarorende) {
        delete paarorende.opprettet;
        let body = "'" + JSON.stringify(paarorende) + "'";
        this.http.post(this.server + 'paarorende/update', body, this.options)
            .toPromise()
            .then(response => {
            })
    }

    deletePaarorende(paarorende: Paarorende) {
        console.log(paarorende.id);
        for (var i = 0; i < this.dataStore.selectedPersonal.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.selectedPersonal.paarorende[i].id) {
                this.dataStore.selectedPersonal.paarorende.splice(i-1);
                this.deletePaarorendeBackend(paarorende);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                break;
            }
        }
    }

    deletePaarorendeBackend(paarorende: Paarorende) {
        return this.http.get(this.server + 'paarorende/remove/' + paarorende.id)
            .toPromise()
            .then(response => {
                this.getAllPaarorende(this.dataStore.selectedPersonal);
            })
            .catch();
    }

    getAllInternkort(id: number) {
        this.http.get(this.server + 'personal/getallkort/' + id)
            .toPromise()
            .then(internkort => {
                let decoded = internkort.json();
                console.log(decoded);
                this.setInternkort(decoded);
            })
            .catch(error => {
                console.log(error);
            });
    }

    
    setInternkort(internkort:Personal_kort[]) {
        this.dataStore.selectedPersonal.personal_kort = internkort;
        this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
    }

    selectInternkort(internkort: Personal_kort){
        this.dataStore.selectedInternkort = internkort;
        this._selectedInternkort.next(Object.assign({}, this.dataStore).selectedInternkort); 
    }

    addInternkort(internkort: Personal_kort){
        let body = "'" + JSON.stringify(internkort) + "'"; 
       return this.http.post(this.server + 'personal/addkort', body, this.options)
        .toPromise()
        .then(response=>{
            this.getAllInternkort(internkort.id_personal); 
        })
    }

    updateInternkort(internkort: Personal_kort){
        let body = "'" + JSON.stringify(internkort) + "'"; 
        return this.http.post(this.server + 'personal/updatekort', body, this.options)
        .toPromise()
        .then(result =>{ 
            return this.getAllInternkort(internkort.id_personal); 
        })
    }



    deleteInternkort(internkort: Personal_kort){
        for (var i = 0; i < this.dataStore.selectedPersonal.personal_kort.length; i++) {
            if (internkort.id = this.dataStore.selectedPersonal.personal_kort[i].id) {
                this.dataStore.selectedPersonal.personal_kort.splice(i-1);
                this.deleteInternkortBackend(internkort);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                break;
            }
        }  
    }

    deleteInternkortBackend(internkort:Personal_kort){
        this.http.get(this.server + 'personal/removekort/' + internkort.id)
        .toPromise()
        .then(response =>{
            this.getAllInternkort(internkort.id_personal); 
        })
    }

    getSearchPersonell(sok: Avansert_sok) {
        let body = "'" + JSON.stringify(sok) + "'"; 
        this.http.post(this.server + 'search/getsearchresults', body, this.options)
            .toPromise()
            .then(searchPersonell => {
                let decoded = searchPersonell.json();
                this.setSearchPersonell(decoded);
                console.log('searchPersonell fra service: ' + decoded);
            })
            .catch(error => {
                console.log(error);
            });
    }

    setSearchPersonell(searchPersonell) {
        this.dataStore.searchPersonell = searchPersonell;
        this._searchPersonell.next(Object.assign({}, this.dataStore).searchPersonell);
    };
}
