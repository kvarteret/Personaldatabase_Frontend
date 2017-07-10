import { NativeDateAdapter } from '@angular/material';

export class NorwegianDateAdapter extends NativeDateAdapter {

    format(date: Date, displayFormat: Object): string {
        const day = date.getDate();
        const month = date.getMonth() + 1;
        const year = date.getFullYear();
        return this._to2digit(day) + '.' + this._to2digit(month) + '.' + year;
    }

    private _to2digit(n: number) {
        return ('00' + n).slice(-2);
    }

    parse(value: any): Date | null {
        if ((typeof value === 'string') && (value.indexOf('/') > -1)) {
            const str = value.split('/');
            return new Date(Number(str[2]), Number(str[1]) - 1, Number(str[0]), 12);
        }

        const timestamp = typeof value === 'number' ? value : Date.parse(value);
        return isNaN(timestamp) ? null : new Date(timestamp);
    }

}
