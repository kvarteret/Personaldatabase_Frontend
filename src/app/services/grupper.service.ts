import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { ServerService } from './server.service';
import { ExtendedHttpService } from 'app/services/http.service';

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
        private http: ExtendedHttpService,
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
        this.http.extendedGet(this.server + 'grupper/getall')
            .toPromise()
            .then(grupper => {
                const decoded = grupper.json();
                this.setGrupper(decoded);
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
        return this.http.extendedGet(this.server + 'grupper/get/' + id)
            .toPromise();

    }
    newGruppe(gruppe: Gruppe) {
        this.dataStore.selectedGruppe = gruppe;
        this._selectedGruppe.next(Object.assign({}, this.dataStore).selectedGruppe);
        return this.newGruppeBackend(gruppe);
    }

    newGruppeBackend(gruppe) {
        const body = JSON.stringify(gruppe);
        return this.http.jsonPost(this.server + 'grupper/add', body)
            .toPromise()
            .then(response => {
                const id = response.json();
                gruppe.id = id;
                this.dataStore.grupper.push(gruppe);
                this._grupper.next(Object.assign({}, this.dataStore).grupper);
                this.selectGruppe(gruppe);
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
        return this.http.jsonPost(this.server + 'grupper/update', body)
            .toPromise()
            .then(response => { return response.ok; });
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
        return this.http.extendedGet(this.server + 'grupper/remove/' + gruppe.id)
            .toPromise()
            .then(response => {
            });
    }

    getGruppeHistorie(gruppe: Gruppe) {
        return this.http.extendedGet(this.server + 'historie/getallforgruppe/' + gruppe.id)
            .toPromise();
    }

    addGruppeKurs(gruppe: Gruppe, kurs: Kurs) {
        return this.http.extendedGet(this.server + 'grupper/addgroupkurs/' + gruppe.id + '/' + kurs.id)
            .toPromise();
    }

    removeGruppeKurs(gruppe: Gruppe, kurs: Kurs) {
        return this.http.extendedGet(this.server + 'grupper/removegroupkurs/' + gruppe.id + '/' + kurs.id)
            .toPromise();
    }

    getAssociatedKurs(id: number) {
        return this.http.extendedGet(this.server + 'grupper/getassociatedkurs/' + id)
            .toPromise();
    }

    getCurrentSemester() {
        return this.http.extendedGet(this.server + 'search/getcurrentsemester')
            .toPromise();
    }

    addGroupAdmin(groupId: number, accountId: number) {
        return this.http.extendedGet(this.ss.server + 'grupper/addgroupadmin/' + groupId + '/' + accountId)
            .toPromise();
    }

    removeGroupAdmin(groupId: number, accountId: number) {
        return this.http.extendedGet(this.ss.server + 'grupper/removegroupadmin/' + groupId + '/' + accountId)
            .toPromise();
    }

}
