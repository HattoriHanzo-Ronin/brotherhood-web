import type { SubmitEvent } from "react";
import INT32_RANGE from "../config/cat-vs-zombies/int32-range";
import useFormSubmission from "../hooks/use-form-submission";
import type { CreateGiftRequest } from "../types/cat-vs-zombies/gift";
import type { GiftEditorProps } from "../types/cat-vs-zombies/gift-editor";
import UiUtils from "../utils/ui-utils";
import ApiFeedback from "./api-feedback";
import { useOperationContext } from "./operation-provider";

const COST_FIELDS = [
    { field: "gems", label: "Gemas" },
    { field: "gold", label: "Oro" }
] as const;
const GIFT_FIELDS = ["name", "gems", "gold"] as const;

function readCost(data: FormData, field: string): number | null {
    const value = UiUtils.readFormValue(data, field);
    return value === "" ? null : Number(value);
}

export default function GiftEditor(props: GiftEditorProps) {
    const { gift, onSaved, onCancel } = props;
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();
    const { MIN, MAX } = INT32_RANGE;

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = UiUtils.readFormValue(data, "name").trim();
        const gems = readCost(data, "gems");
        const gold = readCost(data, "gold");
        const changes: Partial<CreateGiftRequest> = {
            ...(!gift || gift.name !== name ? { name } : {}),
            ...(!gift || gift.gems !== gems ? { gems } : {}),
            ...(!gift || gift.gold !== gold ? { gold } : {})
        };
        if (gift && !Object.keys(changes).length) {
            onCancel();
            return;
        }

        const result = await submit(function save() {
            return executeApiRequest(function saveGift(api) {
                return gift ? api.updateGift({ id: gift.id, ...changes }) : api.createGift({ name, gems, gold });
            });
        });
        if (result.success) {
            onSaved(result.data);
        }
    }

    return (
        <form className="form-panel character-shared-gift-editor" onSubmit={(event) => void handleSubmit(event)}>
            <h2>{gift ? "Editar regalo compartido" : "Nuevo regalo"}</h2>
            <p className="character-empty">
                El nombre y los costes de este regalo se comparten entre todos los personajes. Se guarda por separado
                del personaje.
            </p>
            <fieldset className="character-editor-fields" disabled={isSubmitting}>
                <div className="form-field">
                    <label htmlFor="shared-gift-name">Nombre del regalo</label>
                    <input id="shared-gift-name" name="name" defaultValue={gift?.name} autoFocus required />
                    <ApiFeedback error={error} field="name" />
                </div>
                <div className="character-gift-costs">
                    {COST_FIELDS.map(function renderCost({ field, label }) {
                        const id = `shared-gift-${field}`;
                        return (
                            <div className="form-field" key={field}>
                                <label htmlFor={id}>{label}</label>
                                <input
                                    id={id}
                                    name={field}
                                    type="number"
                                    min={MIN}
                                    max={MAX}
                                    step={1}
                                    defaultValue={gift?.[field] ?? undefined}
                                />
                                <ApiFeedback error={error} field={field} />
                            </div>
                        );
                    })}
                </div>
            </fieldset>
            <ApiFeedback error={error} fields={GIFT_FIELDS} />
            <div className="form-actions">
                <button className="form-action" type="submit" disabled={isSubmitting}>
                    Guardar regalo
                </button>
                <button className="form-action-secondary" type="button" onClick={onCancel} disabled={isSubmitting}>
                    Cancelar regalo
                </button>
            </div>
        </form>
    );
}
