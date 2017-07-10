import { Pipe, PipeTransform } from '@angular/core';
import { AccountStatus } from 'app/models/account';

@Pipe({
    name: 'StatusPipe'
})
export class StatusPipe implements PipeTransform {
    transform(value: number) {
        return AccountStatus.accountStatusToRoleName(value);
    }

    convert(value) {
        return this.transform(value);
    }
}
