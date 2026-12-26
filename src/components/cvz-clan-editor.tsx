import { useId } from "react";
import type { SubmitEvent } from "react";
import useFormSubmission from "../hooks/use-form-submission";
import type { CvzClanEditorProps, CvzClanFields } from "../types/users/cvz-clan-member";
import UiUtils from "../utils/ui-utils";
import ApiFeedback from "./api-feedback";
import { useOperationContext } from "./operation-provider";

const CLAN_FIELDS = ["experience_contributed", "is_officer", "max_wave", "max_power"] as const;
const COUNTERS = [
    { field: "experience_contributed", label: "Experiencia aportada" },
    { field: "max_power", label: "Poder máximo" }
] as const;
const REFRESH_ERRORS = [
    "USER_NOT_FOUND",
    "CVZ_CLAN_MEMBER_NOT_FOUND",
    "CVZ_CLAN_MEMBER_ALREADY_EXISTS",
    "INTERNAL_ERROR"
] as const;

export default function CvzClanEditor(props: CvzClanEditorProps) {
    const { user, onSaved, onRefresh, onCancel } = props;
    const { id: userId, username, cvz_clan_data: clan } = user;
    const id = useId();
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();

    async function save(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const fields: CvzClanFields = {
            experience_contributed: UiUtils.readFormValue(data, "experience_contributed"),
            max_power: UiUtils.readFormValue(data, "max_power"),
            max_wave: Number(UiUtils.readFormValue(data, "max_wave")),
            is_officer: data.has("is_officer")
        };
        const response = await submit(() => {
            if (!clan) {
                return executeApiRequest((api) => api.createCvzClanMember({ user_id: userId, ...fields }));
            }

            const changes: Partial<CvzClanFields> = {
                ...(fields.experience_contributed !== clan.experience_contributed && {
                    experience_contributed: fields.experience_contributed
                }),
                ...(fields.max_power !== clan.max_power && { max_power: fields.max_power }),
                ...(fields.max_wave !== clan.max_wave && { max_wave: fields.max_wave }),
                ...(fields.is_officer !== clan.is_officer && { is_officer: fields.is_officer })
            };
            return Object.keys(changes).length
                ? executeApiRequest((api) => api.updateCvzClanMember({ user_id: userId, changes }))
                : Promise.resolve({ success: true, data: { user_id: userId, ...clan } } as const);
        });
        if (response.success) {
            onSaved(response.data);
            return;
        }

        if (REFRESH_ERRORS.some((code) => code === response.error.code)) {
            onRefresh();
        }
    }

    return (
        <form className="form-panel cvz-clan-editor" noValidate onSubmit={(event) => void save(event)}>
            <h2>Clan Cat vs Zombies · {username}</h2>
            <fieldset disabled={isSubmitting}>
                {COUNTERS.map(function renderCounter({ field, label }) {
                    return (
                        <div className="form-field" key={field}>
                            <label htmlFor={`${id}-${field}`}>{label}</label>
                            <input
                                id={`${id}-${field}`}
                                name={field}
                                type="text"
                                inputMode="numeric"
                                defaultValue={clan?.[field] ?? "0"}
                            />
                            <ApiFeedback error={error} field={field} />
                        </div>
                    );
                })}
                <div className="form-field">
                    <label htmlFor={`${id}-wave`}>Oleada máxima</label>
                    <input id={`${id}-wave`} name="max_wave" type="number" defaultValue={clan?.max_wave ?? 0} />
                    <ApiFeedback error={error} field="max_wave" />
                </div>
                <label className="user-checkbox">
                    <input name="is_officer" type="checkbox" defaultChecked={clan?.is_officer ?? false} />
                    Oficial
                </label>
                <ApiFeedback error={error} field="is_officer" />
            </fieldset>
            <ApiFeedback error={error} fields={CLAN_FIELDS} />
            <div className="form-actions">
                <button className="form-action" type="submit" disabled={isSubmitting}>
                    {clan ? "Guardar clan CVZ" : "Añadir al clan CVZ"}
                </button>
                <button className="form-action-secondary" type="button" disabled={isSubmitting} onClick={onCancel}>
                    Cancelar clan
                </button>
            </div>
        </form>
    );
}
