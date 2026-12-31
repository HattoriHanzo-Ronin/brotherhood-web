import { useState } from "react";
import type { SubmitEvent } from "react";
import type { ApiResponse } from "../types/api/api-response";
import type { SquadCatSkin, SquadCatSkinSaveResult, UpdateSquadCatSkinRequest } from "../types/squad-cats/squad-cat";
import type { SquadCatSkinEditorProps } from "../types/squad-cats/squad-cat-presentation";
import useFormSubmission from "../hooks/use-form-submission";
import UiUtils from "../utils/ui-utils";
import ApiFeedback from "./api-feedback";
import { useOperationContext } from "./operation-provider";

export default function SquadCatSkinEditor(props: SquadCatSkinEditorProps) {
    const { catId, skin, onSaved, onCancel, onMissing } = props;
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();
    const [image, setImage] = useState<File | null>(null);
    const [savedSkin, setSavedSkin] = useState<SquadCatSkin | null>(null);

    function closeEditor() {
        if (savedSkin) {
            onSaved({ skin: savedSkin });
            return;
        }

        onCancel();
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = UiUtils.readFormValue(data, "name").trim();
        const attack_percentage = Number.parseFloat(UiUtils.readFormValue(data, "attack_percentage"));
        const details: Omit<UpdateSquadCatSkinRequest, "id"> = {};
        if (!skin || name !== skin.name) {
            details.name = name;
        }

        if (!skin || attack_percentage !== skin.attack_percentage) {
            details.attack_percentage = attack_percentage;
        }

        if (!savedSkin && !Object.keys(details).length && !image) {
            onCancel();
            return;
        }

        const result = await submit(async function save(): Promise<ApiResponse<SquadCatSkinSaveResult>> {
            const response: ApiResponse<SquadCatSkin> = savedSkin
                ? { success: true, data: savedSkin }
                : skin && !Object.keys(details).length
                  ? { success: true, data: skin }
                  : await executeApiRequest(function saveDetails(api) {
                        return skin
                            ? api.updateSquadCatSkin({ id: skin.id, ...details })
                            : api.createSquadCatSkin({ cat_id: catId, name, attack_percentage });
                    });
            if (!response.success) {
                return response;
            }

            const saved = response.data;
            if (!image) {
                return { success: true, data: { skin: saved } };
            }

            setSavedSkin(saved);
            const { id } = saved;
            const uploaded = await executeApiRequest((api) => api.saveSquadCatSkinImage({ id, file: image }));
            if (!uploaded.success) {
                return uploaded;
            }

            return { success: true, data: { skin: saved, imageId: id } };
        });
        if (result.success) {
            onSaved(result.data);
            return;
        }

        if (result.error.code === "SQUAD_CAT_SKIN_NOT_FOUND" || result.error.code === "SQUAD_CAT_NOT_FOUND") {
            onMissing();
        }
    }

    return (
        <form className="form-panel squad-cat-skin-editor" noValidate onSubmit={(event) => void handleSubmit(event)}>
            <h2>{skin ? "Editar skin" : "Añadir skin"}</h2>
            <p className="form-notice">
                La skin se guarda por separado del gato. Su bonificación no modifica el ataque base.
            </p>
            <fieldset className="squad-cat-editor-fields" disabled={isSubmitting || savedSkin !== null}>
                <div className="form-field">
                    <label htmlFor="squad-skin-name">Nombre de la skin</label>
                    <input id="squad-skin-name" name="name" defaultValue={skin?.name} autoFocus />
                    <ApiFeedback error={error} field="name" />
                </div>
                <div className="form-field">
                    <label htmlFor="squad-skin-attack">Bonificación de ataque (%)</label>
                    <input
                        id="squad-skin-attack"
                        name="attack_percentage"
                        type="number"
                        step="any"
                        defaultValue={skin?.attack_percentage}
                    />
                    <ApiFeedback error={error} field="attack_percentage" />
                </div>
            </fieldset>
            <div className="form-field">
                <label htmlFor="squad-skin-image">Imagen JPEG, PNG o WebP de la skin (hasta 5 MiB)</label>
                <input
                    id="squad-skin-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isSubmitting}
                    onChange={({ currentTarget: { files } }) => setImage(files?.[0] ?? null)}
                />
                <ApiFeedback error={error} field="file" />
            </div>
            {savedSkin && (
                <p className="form-notice" role="status">
                    La skin ya está guardada. Puedes reintentar la imagen o terminar.
                </p>
            )}
            <ApiFeedback error={error} fields={["name", "attack_percentage", "file"]} />
            <div className="form-actions">
                <button className="form-action" type="submit" disabled={isSubmitting}>
                    {savedSkin ? "Reintentar imagen" : "Guardar skin"}
                </button>
                <button className="form-action-secondary" type="button" disabled={isSubmitting} onClick={closeEditor}>
                    {savedSkin ? "Terminar sin subir imagen" : "Cancelar skin"}
                </button>
            </div>
        </form>
    );
}
