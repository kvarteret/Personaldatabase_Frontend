import { Group } from './group';
import { Contact } from './contact'; 

export class Person {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    sex: string;
    birthday: string;
    internCard: number;
    contacts: Contact[];
    groups: Group[];
}

