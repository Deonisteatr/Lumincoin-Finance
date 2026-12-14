import {AuthUtils} from "./auth-utils";

export class CheckOfSession {
    public static async check(redirect = true): Promise<boolean> {
        let accessToken: string | null = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);

        if (!accessToken) {
            // пробуем обновить
            const refreshed: boolean = await AuthUtils.updateRefreshToken();
            if (!refreshed) {
                if (redirect) {
                    AuthUtils.removeAuthInfo();
                    window.location.hash = '#/login';
                }
                return false;
            }
            accessToken = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);
        }
        return !!accessToken;
    }
}