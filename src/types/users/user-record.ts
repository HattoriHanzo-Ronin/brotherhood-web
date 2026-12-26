import type { CvzClanData } from "./cvz-clan-member";
import type { LoginRequest, Role, SessionUser } from "../auth/session";

export type UserRecord = Omit<SessionUser, "roles"> & {
    readonly main_account_id?: string | null;
    readonly secondary_account_id?: string | null;
    readonly cvz_clan_data?: CvzClanData;
    readonly active: boolean;
    readonly created_at?: string | null;
    readonly updated_at?: string | null;
    readonly roles?: Role[];
};
export type CreateUserRequest = LoginRequest & {
    readonly main_account_id?: string | null;
    readonly active: boolean;
    readonly roles?: Role[];
    readonly scope?: Role[];
};
export type UpdateUserRequest = Pick<UserRecord, "id"> & Partial<CreateUserRequest>;
export type UpdateUsernameRequest = Pick<UpdateUserRequest, "id"> & Pick<LoginRequest, "username">;

export type UsersResponse = { readonly version: string; readonly data: UserRecord[] };
