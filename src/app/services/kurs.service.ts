import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { ServerService } from './server.service';

import 'rxjs/add/operator/toPromise';
import { Kurs, KursAdd } from './../models/kurs';
import { HistorieListItemForGruppe, Historie } from './../models/historie';
import { HistorieKurs } from '../models/historie_kurs';
import { ExtendedHttpService } from 'app/services/http.service';

@Injectable()
export class KursService {

    private dataStore: {
        selectedKurs: Kurs,
        kurs: Kurs[]
    };

    selectedKurs: Observable<Kurs>;
    private _selectedKurs: BehaviorSubject<Kurs>;

    kurs: Observable<Kurs[]>;
    private _kurs: BehaviorSubject<Kurs[]>;

    constructor(
        private http: ExtendedHttpService,
        private ss: ServerService
    ) {
        this.dataStore = {
            selectedKurs: null,
            kurs: []
        };

        this._selectedKurs = new BehaviorSubject<Kurs>(null);
        this.selectedKurs = this._selectedKurs.asObservable();

        this._kurs = new BehaviorSubject<Kurs[]>(null);
        this.kurs = this._kurs.asObservable();
        this.checkForSelectedKurs();
    }

    getAllKurs() {
        this.http.extendedGet(this.ss.baseUrl + 'kurs/getall')
            .toPromise()
            .then(kurs => {
                const decoded = kurs.json();
                this.setKurs(decoded);
            });
    }

    getKurs(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'kurs/get/' + id)
            .toPromise()
            .then(kurs => {
                const decoded: Kurs = kurs.json();
                return this.selectKurs(decoded);
            });
    }

    setKurs(kurs: Kurs[]) {
        this.dataStore.kurs = kurs;
        this._kurs.next(Object.assign({}, this.dataStore).kurs);
    };

    selectKurs(kurs: Kurs) {
        this.dataStore.selectedKurs = kurs;
        this._selectedKurs.next(Object.assign({}, this.dataStore).selectedKurs);
        this.getAssociatedGrupper(kurs);
        sessionStorage.setItem('SelectedKurs', JSON.stringify(kurs));
    }

    checkForSelectedKurs() {
        const sessionKurs = JSON.parse(sessionStorage.getItem('SelectedKurs'));
        if (sessionKurs != null) {
            this.dataStore.selectedKurs = sessionKurs;
            this._selectedKurs.next(Object.assign({}, this.dataStore).selectedKurs);
        }
    }

    newKurs(kurs: KursAdd) {
        const newKurs: Kurs = new Kurs;
        this.selectKurs(newKurs);
        return this.insertKursBackend(kurs);
    }

    insertKursBackend(kurs: KursAdd) {
        const body = JSON.stringify(kurs);
        return this.http.jsonPost(this.ss.baseUrl + 'kurs/add', body)
            .toPromise()
            .then(response => {
                const kursId = response.json();
                return this.getKurs(kursId);
            });
    }

    insertHistorier(kursHistorier: HistorieKurs[]) {
        const body = JSON.stringify(kursHistorier);
        return this.http.jsonPost(this.ss.baseUrl + 'historiekurs/addall', body)
            .toPromise()
            .then(response => {
                const idList = response.json();
                return response.ok;
            });
    }

    updateKurs(kurs: Kurs) {
        let result = false;
        for (let i = 0; i < this.dataStore.kurs.length; i++) {
            if (kurs.id === this.dataStore.kurs[i].id) {
                this.dataStore.kurs[i] = kurs;
                this._kurs.next(Object.assign(Object, this.dataStore).kurs);
                this.updateKursBackend(kurs);
                result = true;
                return result;
            }
        }
        return result;
    };

    updateKursBackend(kurs: Kurs) {
        const body = JSON.stringify(kurs);
        this.selectKurs(kurs);
        return this.http.jsonPost(this.ss.baseUrl + 'kurs/update', body)
            .toPromise()
            .then(response => { return response.ok; });
    }

    removeKurs(kurs: Kurs) {
        let result = false;
        for (let i = 0; i < this.dataStore.kurs.length; i++) {
            if (kurs.id === this.dataStore.kurs[i].id) {
                this.dataStore.kurs.splice(i);
                this._kurs.next(Object.assign({}, this.dataStore).kurs);
                result = true;
            }
        }
        return this.removeKursBackend(kurs);

    };

    removeKursBackend(kurs: Kurs) {
        return this.http.extendedGet(this.ss.baseUrl + 'kurs/remove/' + kurs.id)
            .toPromise();
    }

    getKursHistorie(kurs: Kurs) {
        return this.http.extendedGet(this.ss.baseUrl + 'historiekurs/getallforkurs/' + kurs.id)
            .toPromise();
    }

    removeKursHistorie(id: number) {
        return this.http.extendedGet(this.ss.baseUrl + 'historiekurs/remove/' + id)
            .toPromise().then( response => {
                console.log(response);
                return response.ok;
            });
    }

    insertKursHistorie(historie: HistorieKurs) {
        const body = JSON.stringify(historie);
        return this.http.jsonPost(this.ss.baseUrl + 'historiekurs/add', body)
            .toPromise()
            .then(response => {
                return response.ok;
            });
    }

    getAssociatedGrupper(kurs: Kurs) {
        return this.http.extendedGet(this.ss.baseUrl + 'kurs/getassociatedgrupper/' + kurs.id)
            .toPromise()
            .then(response => {
                const grupper = response.json();
                sessionStorage.setItem('AssociatedGrupper', JSON.stringify(grupper));
                return grupper;
            });
    }
}
