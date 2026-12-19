import type { UserRecord } from "./user-record";

export type UserEditorProps = {
    readonly user?: UserRecord;
    readonly users: readonly UserRecord[];
    readonly canAssignPermissions: boolean;
    readonly onSaved: (user: UserRecord) => void;
    readonly onCancel: () => void;
};
