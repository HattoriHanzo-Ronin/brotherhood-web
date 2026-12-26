import type { UserRecord } from "./user-record";

export type CvzClanData = {
    readonly last_updated: string;
    readonly experience_contributed: string;
    readonly is_officer: boolean;
    readonly last_officer_date: string | null;
    readonly max_wave: number;
    readonly max_power: string;
};
export type CvzClanMember = CvzClanData & { readonly user_id: string };
export type CvzClanFields = Pick<CvzClanData, "experience_contributed" | "is_officer" | "max_wave" | "max_power">;
export type CreateCvzClanMember = { readonly user_id: string } & Partial<CvzClanFields>;
export type UpdateCvzClanMember = { readonly user_id: string; readonly changes: Partial<CvzClanFields> };
export type CvzClanEditorProps = {
    readonly user: UserRecord;
    readonly onSaved: (member: CvzClanMember) => void;
    readonly onRefresh: () => void;
    readonly onCancel: () => void;
};
export type CvzClanSectionProps = {
    readonly user: UserRecord;
    readonly canEdit: boolean;
    readonly onEdit: () => void;
};
