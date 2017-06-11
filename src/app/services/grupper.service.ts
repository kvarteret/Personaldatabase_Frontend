import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Grupper } from './../models/grupper'; 

@Injectable()
export class GrupperService {
    private headers = new Headers({ 'Content-Type': 'application/json' });
    private options = new RequestOptions({ headers: this.headers });
    private server = 'http://localhost:5000/api/';

    private dataStore: {
        selectedGruppe: Grupper,
        grupper: Grupper[]
    }

    selectedGruppe: Observable<Grupper>;
    private _selectedGruppe: BehaviorSubject<Grupper>;


    grupper: Observable<Grupper[]>;
    private _grupper: BehaviorSubject<Grupper[]>;


    constructor(
        private http: Http
    ) {
        this.dataStore = {
            selectedGruppe: null,
            grupper: []
        }

        this._selectedGruppe = new BehaviorSubject<Grupper>(null);
        this.selectedGruppe = this._selectedGruppe.asObservable();

        this._grupper = new BehaviorSubject<Grupper[]>(null);
        this.grupper = this._grupper.asObservable();
        this.getAllGrupper();
    }

    getAllGrupper() {
        this.http.get(this.server + 'grupper/getall')
            .toPromise()
            .then(grupper => {
                let decoded = grupper.json();
                this.setGrupper(decoded);
            })
            .catch(error => {
                console.log(error);
            });
    }

    setGrupper(grupper: Grupper[]) {
        this.dataStore.grupper = grupper;
        this._grupper.next(Object.assign({}, this.dataStore).grupper);
    };


    selectGruppe(gruppe: Grupper) {
        this.dataStore.selectedGruppe = gruppe; 
        this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe); 
        sessionStorage.setItem('KvarteretSelectedGruppe', JSON.stringify(gruppe));
    }

    CheckForSelectedGruppe() {
        var sessionGruppe = JSON.parse(sessionStorage.getItem("KvarteretSelectedGruppe"));
        if (sessionGruppe != null) {
            this.dataStore.selectedGruppe = sessionGruppe;
            this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe);
        }
    }

    newGruppe(gruppe: Grupper) {
        this.dataStore.selectedGruppe = gruppe;
        this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe);
        this.newGruppeBackend(gruppe);
    }

    newGruppeBackend(gruppe) {
        let body = "'" + JSON.stringify(gruppe) + "'"; // Stringify payload
        return this.http.post(this.server + 'grupper/add', body, { headers: this.headers })
            .toPromise()
            .then(response => {
                let id = response.json();
                gruppe.id = id;
                this.dataStore.grupper.push(gruppe);
                this._grupper.next(Object.assign({}, this.dataStore).grupper);
                this.selectGruppe(gruppe);
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    updateGruppe(gruppe: Grupper) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.grupper.length; i++) {
            if (gruppe.id == this.dataStore.grupper[i].id) {
                this.dataStore.grupper[i] = gruppe;
                this._grupper.next(Object.assign(Object, this.dataStore).grupper);
                this.updateGruppeBackend(gruppe);
                result = true;
                return result;
            }
        }
        return result;
    };

    updateGruppeBackend(gruppe: Grupper) {
        let body = "'" + JSON.stringify(gruppe) + "'";
        this.http.post(this.server + 'grupper/update', body, this.options)
            .toPromise()
            .then(response => { })
            .catch(error => {
                console.log('Error: ' + error);
            });
    }

    removegruppe(gruppe: Grupper) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.grupper.length; i++) {
            if (gruppe.id == this.dataStore.grupper[i].id) {
                this.dataStore.grupper.splice(i, 1);
                //TODO delete backend.
                this.removeGruppeBackend(gruppe);
                result = true;
                return result;
            }
        }
        return result;
    };

    removeGruppeBackend(gruppe: Grupper) {
        this.http.get(this.server + 'gruppe/remove/' + gruppe.id)
            .toPromise()
            .then(response => {
                console.log(response);
            })
            .catch(error => {
                console.log(error);
            })
    }
}
