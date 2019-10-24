import { Injectable } from '@angular/core';
import { XHRBackend, RequestOptions, Response, Http, Headers, ResponseContentType } from '@angular/http';
import { MatSnackBar } from '@angular/material';
import { Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import 'rxjs/add/observable/throw';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { Subscriber } from 'rxjs/Subscriber';
import { saveAs } from 'file-saver';
import 'rxjs/add/operator/catch';
import 'rxjs/add/operator/map';
import { Constants, LocalStorageConstants, AuthFeedbackConstants, RouteConstants } from 'app/constants';
import { Account, AccountRefreshModel } from 'app/models/account';
import { PersonalFil } from 'app/models/personal';

@Injectable()
export class ExtendedHttpService extends Http {
    expirationDuration: number;
    refreshingToken = false;

    constructor(
        private backend: XHRBackend,
        private defaultOptions: RequestOptions,
        private router: Router,
        private snackBar: MatSnackBar
    ) {
        super(backend, defaultOptions);
    }

    jsonPostNoAuth(url: string, body: string) {
        return super.post(url, body, this.usePostAnonReqOpts()).catch(this.catchErrors());
    }

    jsonPost(url: string, body: string): Promise<any> {
        if (this.refreshTokenIfNeeded()) {
            return this.doJsonPost(url, body).toPromise();
        }
    }

    private doJsonPost(url: string, body: string): Observable<any> {
        return super.post(url, body, this.usePostJsonAuthReqOpts()).catch(this.catchErrors());
    }

    
    jsonPatch(url: string, body: string): Promise<any> {
        if (this.refreshTokenIfNeeded()) {
            return this.doJsonPatch(url, body).toPromise();
        }
    }

    private doJsonPatch(url: string, body: string): Observable<any> {
        return super.patch(url, body, this.usePatchJsonAuthReqOpts()).catch(this.catchErrors());
    }


    filePost(url: string, file: File): Promise<any> {
        const formData = new FormData();
        formData.append('file', file);
        if (this.refreshTokenIfNeeded()) {
            return this.doFilePost(url, formData).toPromise();
        }
    }

    private doFilePost(url: string, formData: FormData): Observable<any> {
        return super.post(url, formData, this.usePostImageAuthReqOpts()).catch(this.catchErrors());
    }

    fileDownload(url: string, file: PersonalFil): void {
        if (this.refreshTokenIfNeeded()) {
            this.doFileDownload(url, file);
        }
    }

    private doFileDownload(url: string, file: PersonalFil): void {
        super.get(url, this.useGetFileAuthReqOpts())
            .map((res: Response) => res.blob())
            .subscribe(data => {
                const blob = new Blob([data], this.getMimeTypeFromExtension(file.filetype));
                saveAs(blob, file.filename);
            }, err => {
                this.catchErrors();
            });
    }

    private getMimeTypeFromExtension(fileExtension: string): BlobPropertyBag {
        let mimeType: BlobPropertyBag;
        if (fileExtension === '.pdf') {
            mimeType = { type: 'application/pdf' };
        }
        if (fileExtension === '.jpg' || fileExtension === '.jpeg') {
            mimeType = { type: 'images/jpeg' };
        }
        if (fileExtension === '.png') {
            mimeType = { type: 'images/png' };
        }
        return mimeType;
    }

    extendedGet(url: string): Promise<any> {
        if (this.refreshTokenIfNeeded()) {
            return this.doExtendedGet(url).toPromise();
        }
    }

    
    private doExtendedGet(url: string): Observable<any> {
        return super.get(url, this.useGetAuthReqOpts()).catch(this.catchErrors());
    }
    
    extendedDelete(url: string): Promise<any> {
        if (this.refreshTokenIfNeeded()) {
            return this.doExtendedDelete(url).toPromise();
        }
    }

    private doExtendedDelete(url: string): Observable<any> {
        return super.delete(url, this.useGetAuthReqOpts()).catch(this.catchErrors());
    }


    fileGet(url: string): Observable<any> {
        if (this.refreshTokenIfNeeded()) {
            return this.doFileGet(url);
        }
    }

    private doFileGet(url: string): Observable<any> {
        return new Observable((observer: Subscriber<string>) => {
            let objectUrl: string = null;

            super.get(url, this.useGetFileAuthReqOpts()).subscribe(m => {
                objectUrl = URL.createObjectURL(m.blob(), );
                observer.next(objectUrl);
            });

            return () => {
                if (objectUrl) {
                    URL.revokeObjectURL(objectUrl);
                    objectUrl = null;
                }
            };
        });
    }

    calculateExpirationDuration(): void {
        this.expirationDuration = Number.parseInt(localStorage.getItem(LocalStorageConstants.Expiration)) - Date.now();
    }

    private shouldRefreshToken() {
        this.calculateExpirationDuration();
        // console.log('Expiration duration is ' + this.expirationDuration / 60000 + ' minutes.');

        if (this.expirationDuration < 0 && !this.refreshingToken) {
            console.log('Refreshing token.');
            return true;
        }
        return false;
    }

    async refreshTokenIfNeeded(): Promise<boolean> {
        if (this.shouldRefreshToken()) {
            while (this.refreshingToken) {
                setTimeout(() => {}, 100);
            }
            return this.refreshToken();
        }
        return true;
    }

    private refreshToken(): Promise<boolean> {
        this.refreshingToken = true;

        const refreshToken = localStorage.getItem(LocalStorageConstants.RefreshToken);

        const user: Account = JSON.parse(localStorage.getItem(LocalStorageConstants.CurrentUser));

        const body = JSON.stringify(new AccountRefreshModel(user.username, refreshToken));
        return this.jsonPostNoAuth(Constants.BaseUrl + 'account/createtoken', body)
            .toPromise()
            .then(response => {
                const accessToken = response.json() && response.json().access_token;
                if (accessToken) {
                    localStorage.setItem(LocalStorageConstants.AccessToken, accessToken);
                    localStorage.setItem(LocalStorageConstants.Expiration, Date.parse(response.json().expiration).toString());
                    console.log('Access token was refreshed.');
                    this.refreshingToken = false;
                    return true;
                }
                this.refreshingToken = false;
                return false;
            })
            .catch(error => {
                this.refreshingToken = false;
                return false;
            });
    }

    private catchErrors() {
        return (res: Response) => {
            if (res.status === 401) {
                if (this.shouldRefreshToken()) {
                    return this.refreshToken();
                } else {
                    this.router.navigate([RouteConstants.Login]);
                    this.snackBar.open(AuthFeedbackConstants.InvalidSession, null, {
                        duration: 5000
                    });
                    console.error(AuthFeedbackConstants.InvalidSession);
                    return;
                }
            }
            if (res.status === 403) {
                this.router.navigate([RouteConstants.AccessDenied]);
                this.snackBar.open(AuthFeedbackConstants.AccessDenied, null, {
                    duration: 5000
                });
                console.error(AuthFeedbackConstants.AccessDenied);
                return;
            }
            if (res.text() != null && res.text().length > 0) {
                console.error(res.text());
            }
            return Observable.throw(res);
        };
    }

    public getBearerToken() {
        return 'bearer ' + localStorage.getItem(LocalStorageConstants.AccessToken);
    }

    public getRefreshToken() {
        return JSON.parse(localStorage.getItem(LocalStorageConstants.RefreshToken));
    }

    public getAccessExpiration() {
        return Number.parseInt(localStorage.getItem(LocalStorageConstants.Expiration));
    }

    private addAuthorizationHeader(header: Headers) {
        return header.append('Authorization', this.getBearerToken());
    }

    private addApplicationJsonHeader(header: Headers) {
        return header.append('Content-Type', 'application/json');
    }

    usePostImageAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
        return new RequestOptions({ headers: header });
    }

    usePostJsonAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
        this.addApplicationJsonHeader(header);
        return new RequestOptions({ headers: header });
    }

    usePatchJsonAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
        this.addApplicationJsonHeader(header);
        return new RequestOptions({ headers: header });
    }

    usePostAnonReqOpts() {
        const header = new Headers();
        this.addApplicationJsonHeader(header);
        return new RequestOptions({ headers: header });
    }

    useGetAuthReqOpts() {
        const header = new Headers();
        this.addAuthorizationHeader(header);
        return new RequestOptions({ headers: header });
    }

    useGetFileAuthReqOpts() {
        const opts = new RequestOptions({ responseType: ResponseContentType.Blob });
        opts.headers = new Headers();
        this.addAuthorizationHeader(opts.headers);
        return opts;
    }
}
