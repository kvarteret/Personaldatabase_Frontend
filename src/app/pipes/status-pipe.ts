import { Pipe, PipeTransform } from '@angular/core'; 

@Pipe({
    name: 'StatusPipe'
})
export class StatusPipe implements PipeTransform {
    transform(value: number) {
        switch (value) {
            case 0:
                return 'Administrator';
            case 1:
                return 'Gruppeadministrator';
            case 2:
                return 'Tilskuer';
            default:
                return 'Tilskuer'; 
        }

    }

    convert(value){
        return this.transform(value); 
    }
}