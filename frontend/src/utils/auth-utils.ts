import config from "../../config/config";
import {UserInfoType} from "../types/user-info.type";
import {RefreshResponseType} from "../types/refresh-response.type";

export class AuthUtils {
    public static accessTokenKey: string = 'accessToken';
    public static refreshTokenKey: string = 'refreshToken';
    public static userInfoTokenKey: string = 'userInfo';

    // Записать токены и userInfo в localStorage
    public static setAuthInfo(
        accessToken: string | null,
        refreshToken: string | null,
        userInfo: UserInfoType | null = null
    ): void {
        if (accessToken) {
            localStorage.setItem(this.accessTokenKey, accessToken);
        }
        if (refreshToken) {
            localStorage.setItem(this.refreshTokenKey, refreshToken);
        }
        if (userInfo) {
            localStorage.setItem(this.userInfoTokenKey, JSON.stringify(userInfo));
        }
    }

    // Удалить токены и userInfo из localStorage
    public static removeAuthInfo(): void {
        localStorage.removeItem(this.accessTokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        localStorage.removeItem(this.userInfoTokenKey);
    }

    // Получить токены и userInfo из localStorage
    // Перегрузки
    static getAuthInfo(key: string): string | null;
    static getAuthInfo(key?: null): {
        accessToken: string | null;
        refreshToken: string | null;
        userInfo: string | null;
    };
    public static getAuthInfo(key: string | null = null): string | null | {
        accessToken: string | null;
        refreshToken: string | null;
        userInfo: string | null;
    } {
        if (key && [this.accessTokenKey, this.refreshTokenKey, this.userInfoTokenKey].includes(key)) {
            return localStorage.getItem(key)
        }
        return {
            accessToken: localStorage.getItem(this.accessTokenKey),
            refreshToken: localStorage.getItem(this.refreshTokenKey),
            userInfo: localStorage.getItem(this.userInfoTokenKey),
        }
    }

    //Функция для запроса на обновление токена
    public static async updateRefreshToken(): Promise<boolean> {
        let result: boolean = false; //флаг по умолчанию
        const refreshToken: string | null = this.getAuthInfo(this.refreshTokenKey);
        //Проверяем наличие рефрештокена
        if (refreshToken) {
            const response: Response = await fetch(config.host + '/refresh', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({refreshToken: refreshToken}),
            });
            if (response && response.status === 200) {
                const data: RefreshResponseType = await response.json();
                if (data && data.tokens && !data.error) {
                    this.setAuthInfo(data.tokens.accessToken,
                        data.tokens.refreshToken)
                    result = true;
                }
            }
            if (!result) {
                this.removeAuthInfo();
            }
        }
        return result;
    }
}