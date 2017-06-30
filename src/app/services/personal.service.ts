import { Injectable } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Headers, RequestOptions, Http, Response, Jsonp } from '@angular/http';
import { Personal } from './../models/personal';
import { Paarorende } from './../models/paarorende';
import { PersonalKort } from './../models/personal_kort';
import { AvansertSok } from './../models/avansert_sok';
import { Verv } from './../models/verv';
import { Historie } from './../models/historie';
import { ServerService } from './server.service';


import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';

@Injectable()
export class PersonalService {
    private server: string;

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
        private http: Http,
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

        this.server = this.ss.server;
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
        this.http.get(this.server + 'personal/getall', this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(personell => {
                const decoded = personell.json();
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
        return this.http.get(this.server + 'personal/get/' + id, this.ss.useGetAuthReqOpts())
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
        return this.http.get(this.server + 'personal/get/' + personal.id, this.ss.useGetAuthReqOpts())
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
        return this.http.post(this.server + 'personal/add', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                const id = response.json();
                return this.getPersonal(id);
            })
            .catch(error => {
                console.log('fail: ' + error);
            });
    }

    updatePersonal(personal: Personal) {
        delete personal.opprettet;
        personal.fullt_navn = personal.fornavn + ' ' + personal.etternavn;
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
        this.http.post(this.server + 'personal/update', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                this.getPersonal(personal.id);
            })
            .catch(error => {
                console.log('Error: ' + error);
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
        this.http.get(this.server + 'personal/remove/' + personal.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(response => {
            })
            .catch(error => {
            });
    }


    // Funksjonalitet for å hente/sette/oppdatere spesifikk pårørende.
    getAllPaarorende(personal: Personal) {
        return this.http.get(this.server + 'paarorende/getall/' + personal.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                this.dataStore.selectedPersonal = personal;
                this.dataStore.selectedPersonal.paarorende = result.json();
                this.setPersonal(this.dataStore.selectedPersonal);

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
            });
    }

    addPaarorendeBackend(paarorende: Paarorende): Promise<any> {
        const body = JSON.stringify(paarorende);
        return this.http.post(this.server + 'paarorende/add', body, this.ss.usePostJsonAuthReqOpts())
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
        this.http.post(this.server + 'paarorende/update', body, this.ss.usePostJsonAuthReqOpts())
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
        return this.http.get(this.server + 'paarorende/remove/' + paarorende.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(response => {
                this.getAllPaarorende(this.dataStore.selectedPersonal);
            })
            .catch();
    }

    getAllInternkort(id: number) {
        return this.http.get(this.server + 'personal/getallkort/' + id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(internkort => {
                const decoded = internkort.json();
                this.setInternkort(decoded);
                this.getAllPaarorende(this.dataStore.selectedPersonal);
            })
            .catch(error => {
                console.log(error);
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
        return this.http.post(this.server + 'personal/addkort', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(response => {
                this.getAllInternkort(internkort.id_personal);
            });
    }

    updateInternkort(internkort: PersonalKort) {
        const body = JSON.stringify(internkort);
        return this.http.post(this.server + 'personal/updatekort', body, this.ss.usePostJsonAuthReqOpts())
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
        this.http.get(this.server + 'personal/removekort/' + internkort.id, this.ss.useGetAuthReqOpts())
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
        return this.http.post(this.server + 'search/getsearchresults', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise();
    }

    setSearchPersonell(searchPersonell) {
        this.dataStore.searchPersonell = searchPersonell;
        this._searchPersonell.next(Object.assign({}, this.dataStore).searchPersonell);
    };

    addVerv(verv: Verv) {
        const body = JSON.stringify(verv);
        return this.http.post(this.server + 'verv/add', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(result => {
                // Do something with the result.
            })
            .catch();
    }

    updateVerv(verv: Verv) {
        const body = JSON.stringify(verv);
        return this.http.post(this.server + 'verv/update', body, this.ss.usePostJsonAuthReqOpts())
            .toPromise()
            .then(result => {
                // DO something with the result.
            })
            .catch();
    }

    getAllVerv() {
        return this.http.get(this.server + 'verv/getall', this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                // Do something with the result.
            })
            .catch();
    }

    removeVerv(verv: Verv) {
        return this.http.get(this.server + 'verv/remove/' + verv.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                // Do something with the result.
            })
            .catch();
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
        return this.http.get(this.server + 'personal/getallgrupper/' + this.dataStore.selectedPersonal.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                return result.json();
            })
            .catch();
    }

    GetAllHistorie() {
        return this.http.get(this.server + 'historie/getallforpersonal' + this.dataStore.selectedPersonal.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .then(result => {
                // Do something with the result.
            })
            .catch();
    }

    selectHistorie(historie: Historie) {
        this.dataStore.selectedHistorie = historie;
        this._selectedHistorie.next(Object.assign({}, this.dataStore).selectedHistorie);
        sessionStorage.setItem('SelectedHistorie', JSON.stringify(this.dataStore.selectedHistorie));
    }

    uploadProfileImg(file: File, personal: PersonalKort): Promise<any> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post(this.server + 'personalbilde/upload/' + personal.id, formData, this.ss.usePostImageAuthReqOpts())
        .toPromise()
        .then(result => {
            console.log(result);
        })
        .catch(error => {
            console.log(error);
        });
        /*
        return new Promise((resolve, reject) => {
            const xhr: XMLHttpRequest = new XMLHttpRequest();
            xhr.onreadystatechange = () => {
                if (xhr.readyState === 4) {
                    if (xhr.status === 200) {
                        resolve(<any>JSON.parse(xhr.response));
                    } else {
                        reject(xhr.response);
                    }
                }
            };
            xhr.open('POST', this.server + 'personalbilde/upload/' + personal.id, true);
            const formData = new FormData();
            formData.append('file', file, file.name);
            xhr.send(formData);
        });
        */
    }

    convertFileToBase64(file: File) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function () {
            console.log(reader.result);
            return reader.result;
        };
        reader.onerror = function () {
            console.log(reader.error);
            return null;
        };
    }

    getProfileImg(personal: Personal, thumb: boolean) {
        return this.http.get(this.server + 'personalbilde/getbilde/' + personal.id + '/' + thumb, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    getAllFilerForPersonal(personal: Personal) {
        return this.http.get(this.server + 'personalfil/getallavailable/' + personal.id, this.ss.useGetAuthReqOpts())
            .toPromise()
            .catch();
    }

    uploadFile(file: File, personal: Personal): Promise<any> {
        // return new Promise((resolve, reject) => {
        //     const xhr: XMLHttpRequest = new XMLHttpRequest();
        //     xhr.onreadystatechange = () => {
        //         if (xhr.readyState === 4) {
        //             if (xhr.status === 200) {
        //                 resolve(<any>JSON.parse(xhr.response));
        //             } else {
        //                 reject(xhr.response);
        //             }
        //         }
        //     };
        //     xhr.open('POST', this.server + 'personalfil/upload/' + personal.id, true);
        //     const formData = new FormData();
        //     formData.append('file', file, file.name);
        //     xhr.send(formData);
        // });
        const filereader = new FileReader();
        const body = JSON.stringify(filereader.readAsDataURL(file));
        return this.http.post(this.server + 'personalfil/upload/' + personal.id, body, this.ss.usePostAuthReqOpts())
        .toPromise()
        .then( response => {
            console.log( response );
        })
        .catch();
    }
}
