import {HttpUtils} from "../../utils/http-utils";
import {AuthUtils} from "../../utils/auth-utils";
import {LoginResponseType} from "../../types/login-response.type";
import {HttpResult} from "../../types/httpResult.type";

export class Login {
    private emailElement: HTMLInputElement | null = null;
    private passwordElement: HTMLInputElement | null = null;
    private emailErrorElement: HTMLElement | null = null;
    private passwordErrorElement: HTMLElement | null = null;
    private rememberMeElement: HTMLInputElement | null = null;
    readonly commonErrorElement: HTMLElement | null = null;

    constructor() {

        // Если клиент уже залогинился переводим его на главную страницу
        // (чтобы зарегистрироваться нужно выйти из системы)
        if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey)) {
            location.hash = '#/';
            return;
        }

        this.emailElement = document.getElementById('email') as HTMLInputElement;
        this.passwordElement = document.getElementById('password') as HTMLInputElement;
        this.emailErrorElement = document.getElementById('email-error') as HTMLElement;
        this.passwordErrorElement = document.getElementById('password-error') as HTMLElement;
        this.rememberMeElement = document.getElementById('remember-me') as HTMLInputElement;
        this.commonErrorElement = document.getElementById('common-error') as HTMLElement;

        const processButton = document.getElementById('process-button') as HTMLButtonElement;
        processButton.addEventListener('click', this.login.bind(this));
    }

    private validateForm(): boolean {
        let isValid = true;

        // email
        if (this.emailElement?.value &&
            this.emailElement.value.match(/^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/)) {
            this.emailElement.classList.remove('is-invalid');
            this.emailErrorElement?.classList.remove('d-block');
        } else {
            this.emailElement?.classList.add('is-invalid');
            this.emailErrorElement?.classList.add('d-block');
            isValid = false;
        }
        // password
        if (this.passwordElement?.value) {
            this.passwordElement.classList.remove('is-invalid');
            this.passwordErrorElement?.classList.remove('d-block');
        } else {
            this.passwordElement?.classList.add('is-invalid');
            this.passwordErrorElement?.classList.add('d-block');
            isValid = false;
        }
        return isValid;
    }

    private async login(): Promise<void> {
        if (this.commonErrorElement) {
            this.commonErrorElement.classList.remove('d-block');
        }
        if (!this.validateForm()) {
            return;
        }

        const result: HttpResult<LoginResponseType> = await HttpUtils.request(
            '/login',
            'POST',
            false,
            {
                email: this.emailElement?.value,
                password: this.passwordElement?.value,
                rememberMe: this.rememberMeElement?.checked,
            });

        if (result.error || !result.response || !result.response.tokens?.accessToken ||
            !result.response.tokens?.refreshToken || !result.response.user?.id ||
            !result.response.user?.name || !result.response.user?.lastName) {
            this.commonErrorElement?.classList.add('d-block');
            return;
        }

        // сохранить токены и userInfo
        AuthUtils.setAuthInfo(
            result.response.tokens.accessToken,
            result.response.tokens.refreshToken,
            {
                id: result.response.user.id,
                name: result.response.user.name,
                lastName: result.response.user.lastName,
            }
        );
        location.hash = '#/dashboard';
    }
}