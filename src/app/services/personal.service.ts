import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Personal } from './../models/personal';
import { Paarorende } from './../models/paarorende';

@Injectable()
export class PersonalService {
    private headers = new Headers({ 'Content-Type': 'application/json' });
    private options = new RequestOptions({ headers: this.headers });
    private server = 'http://localhost:5000/api/';

    private dataStore: {
        selectedPersonal: Personal,
        selectedPaarorende: Paarorende,
        personell: Personal[]
    }

    selectedPersonal: Observable<Personal>;
    private _selectedPersonal: BehaviorSubject<Personal>;

    selectedPaarorende: Observable<Paarorende>;
    private _selectedPaarorende: BehaviorSubject<Paarorende>;

    personell: Observable<Personal[]>;
    private _personell: BehaviorSubject<Personal[]>;


    constructor(
        private http: Http
    ) {
        this.dataStore = {
            selectedPersonal: null,
            selectedPaarorende: null,
            personell: []
        }

        this._selectedPersonal = new BehaviorSubject<Personal>(null);
        this.selectedPersonal = this._selectedPersonal.asObservable();
        this._selectedPaarorende = new BehaviorSubject<Paarorende>(null);
        this.selectedPaarorende = this._selectedPaarorende.asObservable();
        this._personell = new BehaviorSubject<Personal[]>(null);
        this.personell = this._personell.asObservable();
        this.getPersonell();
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
    };


    // Funksjonalitet for å hente/opprette/manipulere spesifikk personal.


    selectPersonal(personal: Personal): any {
        return this.http.get(this.server + 'personal/get/' + personal.id)
            .toPromise()
            .then(response => {
                let personal = response.json();
                console.log(personal); 
                this.dataStore.selectedPersonal = personal; 
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal); 
                this.getAllPaarorende(personal);
            });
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

    newPersonal(personal: Personal) {
        this.dataStore.selectedPersonal = personal;
        this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
        this.newPersonalBackend(personal);
    }

    newPersonalBackend(personal) {
        delete personal.paarorende;
        delete personal.id;
        delete personal.opprettet;
        let body = "'" + JSON.stringify(personal) + "'"; // Stringify payload
        return this.http.post('http://localhost:5000/api/personal/add', body, { headers: this.headers })
            .toPromise()
            .then(response => {
                let id = response.json();
                personal.id = id;
                this.dataStore.personell.push(personal);
                this._personell.next(Object.assign({}, this.dataStore).personell);
                this.selectPersonal(personal);
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    updatePersonal(personal: Personal) {
        delete personal.opprettet;
        let result: boolean = false;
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
        this.http.post(this.server + 'personal/update/', body, this.options)
            .toPromise()
            .then(response => { })
            .catch(error => {
                console.log('Error: ' + error);
            });
    }

    removePersonal(personal: Personal) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id == this.dataStore.personell[i].id) {
                this.dataStore.personell.splice(i, 1);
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
        // sessionStorage.setItem('KvarteretSelectedPaarorende', JSON.stringify(paarorende));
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
                this.dataStore.selectedPersonal.paarorende.push(paarorende);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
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
        for (var i = 0; i < this.dataStore.selectedPersonal.paarorende.length; i++) {
            if (paarorende.id = this.dataStore.selectedPersonal.paarorende[i].id) {
                this.dataStore.selectedPersonal.paarorende.splice(i, 1);
                this.deletePaarorendeBackend(paarorende);
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                break;
            }
        }
    }

    deletePaarorendeBackend(paarorende: Paarorende) {
        return this.http.get(this.server + 'paarorende/remove/' + paarorende.id)
            .toPromise()
            .then()
            .catch();
    }




    getKurs(personal: Personal) {

    }

    getGrupper(personal: Personal) {

    }

}
