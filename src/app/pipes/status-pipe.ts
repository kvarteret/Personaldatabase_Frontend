import { Pipe, PipeTransform } from '@angular/core'; 

@Pipe({
    name: 'StatusPipe'
})
export class StatusPipe implements PipeTransform {
    transform(value: number) {
        switch (value) {
            case 0:
                return 'Superadministrator';
            case 1:
                return 'Administrator';
            case 2:
                return 'Gruppeadministrator';
            case 3:
                return 'Tilskuer';
        }

    }

    convert(value){
        return this.transform(value); 
    }
}