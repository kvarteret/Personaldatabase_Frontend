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

        this.getAllPersonal();
    }

    getAllPersonal() {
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

    getPersonal(id): any {
        return this.http.get(this.server + 'personal/get/' + id)
            .toPromise()
            .catch(error => {
                console.log(error);
            });
    }

    selectPersonal(personal) {
        this.getPersonal(personal.id)
            .then(response => {
                this.dataStore.selectedPersonal = response.json();
                this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);
                sessionStorage.setItem('KvarteretSelectedPersonal', JSON.stringify(personal));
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
        this.dataStore.personell.push(personal);
        this._personell.next(Object.assign({}, this.dataStore).personell);
        this.selectPersonal(personal);
        this.newPersonalBackend(personal);
    }

    newPersonalBackend(personal) {
        personal.fullt_navn = personal.fornavn + " " + personal.etternavn;
        personal.kjonn = 'm';
        delete personal.paarorende;
        delete personal.id;
        delete personal.opprettet;

        let body = "'" + JSON.stringify(personal) + "'"; // Stringify payload

        return this.http.post('http://localhost:5000/api/personal/add', body, { headers: this.headers })
            .toPromise()
            .then(response => {
                if (response.statusText == 'Ok') {
                    return;
                }
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    updatePersonal(personal: Personal) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id == this.dataStore.personell[i].id) {
                this.dataStore.personell[i] = personal; 
                this.updatePersonalBackend(personal); 
                this._personell.next(Object.assign(Object, this.dataStore).personell); 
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
            .catch(error => {
                console.log('Error: ' + error);
            });
    }

    removePersonal(personal: Personal) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.personell.length; i++) {
            if (personal.id == this.dataStore.personell[i].id) {
                this.dataStore.personell.splice(i, 1);
                //TODO delete backend.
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

    selectPaarorende(paarorende: Paarorende) {
        this.dataStore.selectedPaarorende = paarorende;
        this._selectedPaarorende.next(Object.assign({}, this.dataStore).selectedPaarorende);
        sessionStorage.setItem('KvarteretSelectedPaarorende', JSON.stringify(paarorende));

    }

    addPaarorende(paarorende: Paarorende) {
        let result: boolean = false;
        this.dataStore.selectedPersonal.paarorende.push(paarorende);
        console.log(this.dataStore.selectedPersonal.paarorende);
        this._selectedPersonal.next(Object.assign({}, this.dataStore).selectedPersonal);

        result = true;
        return result;
    }

    editPaarorende(oldPaarorende: Paarorende, newPaarorende: Paarorende) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.selectedPersonal.paarorende.length; i++) {
            if (oldPaarorende == this.dataStore.selectedPersonal.paarorende[i]) {
                this.dataStore.selectedPersonal.paarorende[i] = newPaarorende;
                result = true;
                return result;
            }
        }
    }

    //TODO må ha en måte å få tak i pårørende.
    getPaarorende(personal: Personal) {
        this.http.get(this.server + 'paarorende/get/' + personal.id)
            .toPromise()
            .then(result => {
                this.dataStore.selectedPersonal.paarorende = result.json();
                return;
            })
            .catch(error => {
                console.log(error);
            });
    }



    getKurs(personal: Personal) {

    }

    getGrupper(personal: Personal) {

    }

}
