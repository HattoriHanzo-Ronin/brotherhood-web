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
