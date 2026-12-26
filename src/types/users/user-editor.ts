import type { SessionUser } from "../auth/session";
import type { UserRecord } from "./user-record";

type ManagedUserEditorProps = {
    readonly user?: UserRecord;
    readonly users: readonly UserRecord[];
    readonly administrator: SessionUser;
    readonly onSaved: (user: UserRecord) => void;
    readonly onCancel: () => void;
};

export type UserEditorProps = ManagedUserEditorProps | { readonly account: SessionUser };
