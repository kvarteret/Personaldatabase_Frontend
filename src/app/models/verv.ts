export class Verv {
    id: number;
    verv: string;
    id_gruppe: number;
    pingvinpoeng: number;
    opprettet: Date;
    editable: boolean;
}

export class VervAddModel {
    id: number;
    verv: string;
    id_gruppe: number;
    pingvinpoeng: number;
    opprettet: Date;

    constructor(verv: Verv) {
        this.id = verv.id;
        this.id_gruppe = verv.id_gruppe;
        this.pingvinpoeng = verv.pingvinpoeng;
        this.verv = verv.verv;
    }

}
