import type { LoginRequest, Role, SessionUser } from "../auth/session";

export type UserRecord = Omit<SessionUser, "roles"> & {
    readonly active: boolean;
    readonly created_at?: string | null;
    readonly updated_at?: string | null;
    readonly roles?: Role[];
};
export type CreateUserRequest = LoginRequest & {
    readonly active: boolean;
    readonly roles?: Role[];
    readonly scope?: Role[];
};
export type UpdateUserRequest = Pick<UserRecord, "id"> & Partial<CreateUserRequest>;
export type UpdateUsernameRequest = Pick<UpdateUserRequest, "id"> & Pick<LoginRequest, "username">;
