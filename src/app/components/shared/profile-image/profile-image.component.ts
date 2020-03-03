import {
    Component, EventEmitter, OnInit, AfterContentInit, Input, Output, ViewChild, ElementRef,
    DoCheck, SimpleChanges, KeyValueDiffer, KeyValueDiffers
} from '@angular/core';
import { saveAs } from 'file-saver';

import { Personal } from 'app/models/personal';
import { PersonalService } from 'app/services/personal.service';

@Component({
    selector: 'app-profile-image',
    templateUrl: './profile-image.component.html',
    styleUrls: ['./profile-image.component.scss']
})
export class ProfileImageComponent implements OnInit, AfterContentInit, DoCheck {
    previousPersonalId: number;
    isTilskuer: Boolean;
    @ViewChild('imgLoader') imgLoader: ElementRef;

    @Input() personal: Personal;
    @Output() personalChange = new EventEmitter<Personal>();
    @Input() newEntity: boolean;
    profileImg = '';

    selectedFile: File;
    private personalDiffer: KeyValueDiffer<string, any>;

    constructor(
        private ps: PersonalService,
        private differs: KeyValueDiffers
    ) { }

    ngOnInit() {
        this.previousPersonalId = this.personal.id;
        this.personalDiffer = this.differs.find(this.personal).create();
    }

    ngAfterContentInit() {
        if (!this.newEntity) {
            this.getProfileImg();
        }
    }

    ngDoCheck(): void {
        const changes = this.personalDiffer.diff(this.personal);
        if (changes) {
            if (this.personal.id !== undefined) {
                if (this.previousPersonalId !== this.personal.id) {
                    this.getProfileImgIfNew();
                }
            }
        }

    }


    clickImgLoader() {
        this.imgLoader.nativeElement.click();
    }

    onChange(event: EventTarget) {
        const eventObj: MSInputMethodContext = <MSInputMethodContext>event;
        const target: HTMLInputElement = <HTMLInputElement>eventObj.target;
        const files: FileList = target.files;
        this.selectedFile = files[0];

        this.personal.profileImg = this.selectedFile;
        this.personalChange.emit(this.personal);

        this.resizeImage(this.selectedFile, 200, 200).then((blob) => {
            this.blobToBase64(blob);
        });
    }

    resizeImage(file: File, maxWidth: number, maxHeight: number): Promise<Blob> {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.src = URL.createObjectURL(file);
            image.onload = () => {
                const width = image.width;
                const height = image.height;

                if (width <= maxWidth && height <= maxHeight) {
                    resolve(file);
                }

                let newWidth;
                let newHeight;

                if (width > height) {
                    newHeight = height * (maxWidth / width);
                    newWidth = maxWidth;
                } else {
                    newWidth = width * (maxHeight / height);
                    newHeight = maxHeight;
                }

                const canvas = document.createElement('canvas');
                canvas.width = newWidth;
                canvas.height = newHeight;

                const context = canvas.getContext('2d');

                context.drawImage(image, 0, 0, newWidth, newHeight);

                canvas.toBlob(resolve, file.type);
            };
            image.onerror = reject;
        });
    }

    private blobToBase64(blob: Blob) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result;
            if (base64String) {
                this.profileImg = base64String;
                if (!this.newEntity) {
                    this.ps.uploadProfileImg(this.selectedFile, this.personal);
                }
            } else {
                this.profileImg = '';
            }
        };
        reader.readAsDataURL(blob);
    }

    downloadProfileImage() {
        let byteString;
        if (this.profileImg.split(',')[0].indexOf('base64') >= 0) {
            byteString = atob(this.profileImg.split(',')[1]);
        } else {
            byteString = encodeURI(this.profileImg.split(',')[1]);
        }

        const mimeString = this.profileImg.split(',')[0].split(':')[1].split(';')[0];

        const ia = new Uint8Array(byteString.length);
        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }

        let extension = '.';
        if (this.profileImg.indexOf('image/png') >= 0) {
            extension += 'png';
        } else if (this.profileImg.indexOf('image/jpeg') >= 0 || this.profileImg.indexOf('image/jpg') >= 0) {
            extension += 'jpg';
        } else {
            console.log('Error: No extension found.');
        }

        saveAs(new Blob([ia], { type: mimeString }), this.personal.id + extension);
    }

    getProfileImg() {
        this.profileImg = '';
        this.ps.getProfileImg(this.personal, false).then(
            response => {
                const obj = response.json();
                console.log('THE PROFILE LINK:', obj);
                if (obj != null) {
                    // this.profileImg = obj.base64;
                    if (obj.filetype === 'jpg' || obj.filetype === 'jpeg') {
                        this.profileImg = 'data:image/jpg;base64,' + obj.base64;
                    } else if (obj.filetype === 'png') {
                        this.profileImg = 'data:image/PNG;base64,' + obj.base64;
                    } else if (obj.filetype === 'azure') {
                      this.profileImg = obj.url;
                    } else {
                        this.profileImg = '';
                    }
                }
            });
    }


    getProfileImgIfNew() {
        this.previousPersonalId = this.personal.id;
        this.ps.getProfileImg(this.personal, false).then(
            response => {
                const obj = response.json();
                console.log('THE PROFILE LINK:', obj);
                if (obj != null) {
                    // this.profileImg = obj.base64;
                    if (obj.filetype === 'jpg' || obj.filetype === 'jpeg') {
                        const profileImg = 'data:image/jpg;base64,' + obj.base64;
                        if (profileImg !== this.profileImg) {
                            this.profileImg = profileImg;
                        }
                    } else if (obj.filetype === 'png') {
                        const profileImg = 'data:image/PNG;base64,' + obj.base64;
                        if (profileImg !== this.profileImg) {
                            this.profileImg = profileImg;
                        }
                    } else if (obj.filetype === 'azure') {
                        this.profileImg = obj.url;
                    } else {
                        this.profileImg = '';
                    }
                }
            });
    }
}
