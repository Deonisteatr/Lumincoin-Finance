import { UserInfoType } from "../types/user-info.type";
export declare class AuthUtils {
    static accessTokenKey: string;
    static refreshTokenKey: string;
    static userInfoTokenKey: string;
    static setAuthInfo(accessToken: string | null, refreshToken: string | null, userInfo?: UserInfoType | null): void;
    static removeAuthInfo(): void;
    static getAuthInfo(key: string): string | null;
    static getAuthInfo(key?: null): {
        accessToken: string | null;
        refreshToken: string | null;
        userInfo: string | null;
    };
    static updateRefreshToken(): Promise<boolean>;
}
//# sourceMappingURL=auth-utils.d.ts.map