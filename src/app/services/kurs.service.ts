import { Injectable } from '@angular/core';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { ServerService } from './server.service';

import 'rxjs/add/operator/toPromise';
import { Kurs, KursAdd } from './../models/kurs';
import { HistorieListItemForGruppe, Historie } from './../models/historie';
import { HistorieKurs } from '../models/historie_kurs';

@Injectable()
export class KursService {
    private server: string;

    private dataStore: {
        selectedKurs: Kurs,
        kurs: Kurs[]
    };

    selectedKurs: Observable<Kurs>;
    private _selectedKurs: BehaviorSubject<Kurs>;

    kurs: Observable<Kurs[]>;
    private _kurs: BehaviorSubject<Kurs[]>;

    constructor(
        private http: Http,
        private ss: ServerService,
    ) {
        this.dataStore = {
            selectedKurs: null,
            kurs: []
        };

        this.server = this.ss.server;
        this._selectedKurs = new BehaviorSubject<Kurs>(null);
        this.selectedKurs = this._selectedKurs.asObservable();

        this._kurs = new BehaviorSubject<Kurs[]>(null);
        this.kurs = this._kurs.asObservable();

    }

    getAllKurs() {
        this.http.get(this.server + 'kurs/getall', this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(kurs => {
                const decoded = kurs.json();
                this.setKurs(decoded);
            })
            .catch(error => {
                console.log(error);
            });
    }
    getKurs(id: number) {
        return this.http.get(this.server + 'kurs/get/' + id, this.ss.useGetAuthReqOpts())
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

    CheckForSelectedKurs() {
        const sessionKurs = JSON.parse(sessionStorage.getItem('SelectedKurs'));
        if (sessionKurs != null) {
            this.dataStore.selectedKurs = sessionKurs;
            this._selectedKurs.next(Object.assign({}, this.dataStore).selectedKurs);
        }
    }

    newKurs(kurs: KursAdd) {
        const newKurs: Kurs = new Kurs;
        this.selectKurs(newKurs);
        return this.newKursBackend(kurs);
    }

    newKursBackend(kurs: KursAdd) {
        const body = JSON.stringify(kurs);
        return this.http.post(this.server + 'kurs/add', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                const kursId = response.json();
                return this.getKurs(kursId);
            })
            .catch(error => {
                console.log('fail: ' + error);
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
        this.http.post(this.server + 'kurs/update', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => { })
            .catch(error => {
                console.log('Error: ' + error);
            });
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
        return this.http.get(this.server + 'kurs/remove/' + kurs.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch(error => {
            });
    }

    getKursHistorie(kurs: Kurs) {
        return this.http.get(this.server + 'historiekurs/getallforkurs/' + kurs.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    removeKursHistorie(id: number) {
        return this.http.get(this.server + 'historiekurs/remove/' + id, this.ss.useGetAuthReqOpts())
            .toPromise().then( response => {
                console.log(response);
                return response.ok;
            })
            .catch(error => {
                console.log('Error: ' + error);
            });
    }

    insertKursHistorie(historie: HistorieKurs) {
        const body = JSON.stringify(historie);
        return this.http.post(this.server + 'historiekurs/add', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                return response.ok;
            })
            .catch(error => {
                console.log('Error: ' + error);
                return false;
            });
    }

    getAssociatedGrupper(kurs: Kurs) {
        return this.http.get(this.server + 'kurs/getassociatedgrupper/' + kurs.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(response => {
                const grupper = response.json();
                sessionStorage.setItem('AssociatedGrupper', JSON.stringify(grupper));
                return grupper;
            })
            .catch(error => {
                console.log('Error: ' + error);
            });
    }
}
