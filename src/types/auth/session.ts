import type USER_ROLE from "../../config/auth/user-role";

export type Role = (typeof USER_ROLE)[keyof typeof USER_ROLE];
export type SessionUser = {
    readonly id: string;
    readonly username: string;
    readonly roles: Role[];
    readonly scope?: Role[];
};
export type SessionResponse = { readonly user: SessionUser };

export type LoginRequest = { readonly username: string; readonly password: string };
export type ChangePasswordRequest = { readonly currentPassword: string; readonly newPassword: string };

/** Identifies an account session and its latest cookie renewal */
export type SessionVersion = { readonly generation: number; readonly revision: number };
export type RestoreSessionOptions = { readonly version?: SessionVersion };
