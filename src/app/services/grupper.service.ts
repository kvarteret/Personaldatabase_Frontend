import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { ServerService } from './server.service';

import 'rxjs/add/operator/toPromise';
import { Gruppe } from './../models/grupper';
import { Kurs } from './../models/kurs';
import { HistorieListItemForGruppe } from './../models/historie';

@Injectable()
export class GrupperService {
    private server: string;

    private dataStore: {
        selectedGruppe: Gruppe,
        grupper: Gruppe[]
    };

    selectedGruppe: Observable<Gruppe>;
    private _selectedGruppe: BehaviorSubject<Gruppe>;

    grupper: Observable<Gruppe[]>;
    private _grupper: BehaviorSubject<Gruppe[]>;

    constructor(
        private http: Http,
        private ss: ServerService
    ) {
        this.dataStore = {
            selectedGruppe: null,
            grupper: []
        };

        this.server = this.ss.server;
        this._selectedGruppe = new BehaviorSubject<Gruppe>(null);
        this.selectedGruppe = this._selectedGruppe.asObservable();

        this._grupper = new BehaviorSubject<Gruppe[]>(null);
        this.grupper = this._grupper.asObservable();
        this.checkForSelectedGruppe();
    }

    getAllGrupper() {
        this.http.get(this.server + 'grupper/getall', this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(grupper => {
                const decoded = grupper.json();
                this.setGrupper(decoded);
            })
            .catch(error => {
                console.log(error);
            });
    }

    setGrupper(grupper: Gruppe[]) {
        this.dataStore.grupper = grupper;
        this._grupper.next(Object.assign({}, this.dataStore).grupper);
        sessionStorage.setItem('Grupper', JSON.stringify(this.dataStore.grupper));
    };

    checkForGrupper() {
        const sessionGrupper = JSON.parse(sessionStorage.getItem('Grupper'));
        if (sessionGrupper !== null ) {
            this.setGrupper(sessionGrupper);
        }
    }

    selectGruppe(gruppe: Gruppe) {
        this.dataStore.selectedGruppe = gruppe;
        this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe);
        sessionStorage.setItem('SelectedGruppe', JSON.stringify(gruppe));
    }

    checkForSelectedGruppe() {
        const sessionGruppe = JSON.parse(sessionStorage.getItem('SelectedGruppe'));
        if (sessionGruppe != null) {
            this.dataStore.selectedGruppe = sessionGruppe;
            this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe);
        }
    }

    getGruppe(id: number) {
        return this.http.get(this.server + 'grupper/get/' + id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();

    }
    newGruppe(gruppe: Gruppe) {
        this.dataStore.selectedGruppe = gruppe;
        this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe);
        return this.newGruppeBackend(gruppe);
    }

    newGruppeBackend(gruppe) {
        const body = JSON.stringify(gruppe);
        return this.http.post(this.server + 'grupper/add', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                const id = response.json();
                gruppe.id = id;
                this.dataStore.grupper.push(gruppe);
                this._grupper.next(Object.assign({}, this.dataStore).grupper);
                this.selectGruppe(gruppe);
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    updateGruppe(gruppe: Gruppe) {
        let result = false;
        for (let i = 0; i < this.dataStore.grupper.length; i++) {
            if (gruppe.id === this.dataStore.grupper[i].id) {
                this.dataStore.grupper[i] = gruppe;
                this._grupper.next(Object.assign(Object, this.dataStore).grupper);
                this.updateGruppeBackend(gruppe);
                result = true;
                return result;
            }
        }
        return result;
    };

    updateGruppeBackend(gruppe: Gruppe) {
        const body = JSON.stringify(gruppe);
        return this.http.post(this.server + 'grupper/update', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => { return response.ok; })
            .catch(error => {
                console.log('Error: ' + error);
            });
    }

    removeGruppe(gruppe: Gruppe) {
        const result = false;
        for (let i = 0; i < this.dataStore.grupper.length; i++) {
            if (gruppe.id === this.dataStore.grupper[i].id) {
                this.dataStore.grupper.splice(i);
                this._grupper.next(Object.assign({}, this.dataStore).grupper);
                return this.removeGruppeBackend(gruppe);
            }
        }
        return this.removeGruppeBackend(gruppe);
    };

    removeGruppeBackend(gruppe: Gruppe) {
        return this.http.get(this.server + 'grupper/remove/' + gruppe.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(response => {
            })
            .catch(error => {
            });
    }

    getGruppeHistorie(gruppe: Gruppe) {
        return this.http.get(this.server + 'historie/getallforgruppe/' + gruppe.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    addGruppeKurs(gruppe: Gruppe, kurs: Kurs) {
        return this.http.get(this.server + 'grupper/addgroupkurs/' + gruppe.id + '/' + kurs.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    removeGruppeKurs(gruppe: Gruppe, kurs: Kurs) {
        return this.http.get(this.server + 'grupper/removegroupkurs/' + gruppe.id + '/' + kurs.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    getAssociatedKurs(id: number) {
        return this.http.get(this.server + 'grupper/getassociatedkurs/' + id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    getCurrentSemester() {
        return this.http.get(this.server + 'search/getcurrentsemester')
            .toPromise()
            .catch();
    }

}
