import type { SessionUser } from "../auth/session";
import type { UserRecord } from "./user-record";

export type UsersManagementProps = { readonly admin: SessionUser };

export type UserEdit = { readonly kind: "create" } | { readonly kind: "edit"; readonly user: UserRecord };
