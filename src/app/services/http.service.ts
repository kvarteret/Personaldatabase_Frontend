import { Injectable } from '@angular/core';
import { Request, XHRBackend, RequestOptions, Response, Http, RequestOptionsArgs, Headers } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';
import { ServerService } from 'app/services/server.service';
import 'rxjs/add/operator/catch';
import 'rxjs/add/observable/throw';

@Injectable()
export class ExtendedHttpService extends Http {

    constructor(backend: XHRBackend, defaultOptions: RequestOptions, private router: Router, private ss: ServerService) {
        super(backend, defaultOptions);
    }

    jsonPost(url: string, body: string) {
        return super.post(url, body, this.ss.usePostJsonAuthReqOpts()).catch(this.catchErrors());
    }

    filePost(url: string, file: File) {
        const formData = new FormData();
        formData.append('file', file);
        return super.post(url, formData, this.ss.usePostImageAuthReqOpts()).catch(this.catchErrors());
    }

    extendedGet(url: string) {
        return super.get(url, this.ss.useGetAuthReqOpts()).catch(this.catchErrors());
    }

    private catchErrors() {
        return (res: Response) => {
            if (res.status === 401) {
                this.router.navigate(['login']);
            }
            if (res.status === 403) {
                this.router.navigate(['access-denied']);
            }
            return Observable.throw(res);
        };
    }
}
