import { Injectable } from '@angular/core';
import { Headers, Http, Response, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';
import { Person } from './../models/person';
import { Contact } from './../models/contact'; 
import { TestData } from './../models/test-data';

@Injectable()
export class PersonelService {
    private headers = new Headers({ 'Content-Type': 'application/json' });
    private dataStore: {
        selectedPerson: Person,
        selectedContact: Contact, 
        personel: Person[]
    }
    selectedPerson: Observable<Person>;
    private _selectedPerson: BehaviorSubject<Person>;

    selectedContact: Observable<Contact>;
    private _selectedContact: BehaviorSubject<Contact>; 

    personel: Observable<Person[]>;
    private _Personel: BehaviorSubject<Person[]>;
    

    constructor(
        private http: Http
    ) {
        this.dataStore = {
            selectedPerson: null,
            selectedContact: null, 
            personel: []
        }

        this._selectedPerson = new BehaviorSubject<Person>(null);
        this.selectedPerson = this._selectedPerson.asObservable();

        this._selectedContact = new BehaviorSubject<Contact>(null); 
        this.selectedContact = this._selectedContact.asObservable(); 

        this._Personel = new BehaviorSubject<Person[]>(null);
        this.personel = this._Personel.asObservable();

        this.setTestData();
    }

    setTestData() {
        console.log(TestData);
        this.dataStore.personel = TestData;
        this._Personel.next(Object.assign({}, this.dataStore).personel);
    }
    selectPerson(person: Person) {
        this.dataStore.selectedPerson = person;
        this._selectedPerson.next(Object.assign({}, this.dataStore).selectedPerson);
        //TODO sett som cookie, så slipper vi problemer med refresh. 
    }

    selectContact(contact:Contact){
        this.dataStore.selectedContact = contact; 
        this._selectedContact.next(Object.assign({}, this.dataStore).selectedContact); 
    }

    updatePerson(person: Person) {
        let result: boolean = false; 
        for (var i = 0; i < this.dataStore.personel.length; i++) {
            if (person.id == this.dataStore.personel[i].id) {
                this.dataStore.personel[i] = person;
                //TODO push til backend; 
                result = true; 
                return result;
            }
        }
        return result; 
    }

    DeletePerson(person: Person) {
        let result: boolean = false;
        for (var i = 0; i < this.dataStore.personel.length; i++) {
            if (person.id == this.dataStore.personel[i].id) {
                this.dataStore.personel.splice(i, 1);
                //TODO delete backend.
                result = true;
                return result;
            }
        }
        return result;
    }

    addContact(contact: Contact){
        let result: boolean = false; 
        this.dataStore.selectedPerson.contacts.push(contact); 
        //TODO push til backend. 
        result = true;
        return result; 
    }

    editContact(oldContact: Contact, newContact: Contact){
        let result: boolean = false; 
        for(var i = 0; i < this.dataStore.selectedPerson.contacts.length; i++){
            if(oldContact == this.dataStore.selectedPerson.contacts[i]){
                this.dataStore.selectedPerson.contacts[i] = newContact;
                result = true; 
                return result;  
            }
        }
    }
}
