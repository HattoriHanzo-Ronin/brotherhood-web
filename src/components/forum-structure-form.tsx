import { useRef, useState } from "react";
import type {
    ForumCategoryFieldsProps,
    ForumCategoryFormProps,
    ForumCategoryInput,
    ForumGroup,
    ForumGroupFormProps,
    ForumStructureFormProps
} from "../types/forum/forum";
import UiUtils from "../utils/ui-utils";
import ForumForm from "./forum-form";
import { useOperationContext } from "./operation-provider";

function readCategory(data: FormData, prefix = ""): Omit<ForumCategoryInput, "group_id"> {
    return {
        name: UiUtils.readFormValue(data, `${prefix}name`).trim(),
        position: Number(UiUtils.readFormValue(data, `${prefix}position`)),
        description: UiUtils.readFormValue(data, `${prefix}description`) || null,
        admin_only_threads: data.has(`${prefix}admin_only_threads`)
    };
}

function CategoryFields(props: ForumCategoryFieldsProps) {
    const { category, prefix = "" } = props;

    return (
        <>
            <label className="form-field">
                Nombre
                <input name={`${prefix}name`} defaultValue={category?.name} required />
            </label>
            <label className="form-field">
                Posición
                <input name={`${prefix}position`} type="number" defaultValue={category?.position ?? 0} required />
            </label>
            <label className="form-field">
                Descripción
                <textarea name={`${prefix}description`} rows={3} defaultValue={category?.description ?? ""} />
            </label>
            <label>
                <input
                    type="checkbox"
                    name={`${prefix}admin_only_threads`}
                    defaultChecked={category?.admin_only_threads}
                />{" "}
                Solo administradores pueden abrir hilos
            </label>
        </>
    );
}

function CategoryForm(props: ForumCategoryFormProps) {
    const { category, groups, onCategorySaved } = props;
    const { executeApiRequest } = useOperationContext();

    async function save(data: FormData) {
        const { name, position, description, admin_only_threads } = readCategory(data);
        const group_id = UiUtils.readFormValue(data, "group_id");
        const changes = {
            ...(group_id !== category.group_id && { group_id }),
            ...(name !== category.name && { name }),
            ...(position !== category.position && { position }),
            ...(description !== category.description && { description }),
            ...(admin_only_threads !== category.admin_only_threads && { admin_only_threads })
        };
        return Object.keys(changes).length
            ? executeApiRequest((api) => api.updateForumCategory({ id: category.id, changes }))
            : ({ success: true, data: category } as const);
    }

    return (
        <ForumForm label="Guardar categoría" onSave={save} onSaved={onCategorySaved}>
            <label className="form-field">
                Grupo
                <select name="group_id" defaultValue={category.group_id} required>
                    {groups.map(function renderOption({ id, name }) {
                        return (
                            <option key={id} value={id}>
                                {name}
                            </option>
                        );
                    })}
                </select>
            </label>
            <CategoryFields category={category} />
        </ForumForm>
    );
}

function GroupForm(props: ForumGroupFormProps) {
    const { group, onChanged, onSaved } = props;
    const { executeApiRequest } = useOperationContext();
    const [savedGroup, setSavedGroup] = useState<ForumGroup | undefined>(group);
    const [drafts, setDrafts] = useState<number[]>([]);
    const [failedCategory, setFailedCategory] = useState<string>("");
    const nextDraft = useRef(0);

    function addCategory() {
        const draft = nextDraft.current++;
        setDrafts((current) => [...current, draft]);
    }

    async function saveGroup(data: FormData) {
        const name = UiUtils.readFormValue(data, "name").trim();
        const position = Number(UiUtils.readFormValue(data, "position"));
        if (!savedGroup) {
            return executeApiRequest((api) => api.createForumGroup({ name, position }));
        }

        const changes = {
            ...(name !== savedGroup.name && { name }),
            ...(position !== savedGroup.position && { position })
        };
        return Object.keys(changes).length
            ? executeApiRequest((api) => api.updateForumGroup({ id: savedGroup.id, changes }))
            : ({ success: true, data: savedGroup } as const);
    }

    async function save(data: FormData) {
        setFailedCategory("");
        const response = await saveGroup(data);
        if (!response.success) {
            return response;
        }

        setSavedGroup(response.data);
        const group_id = response.data.id;
        for (const draft of drafts) {
            const category = readCategory(data, `category-${draft}-`);
            const result = await executeApiRequest((api) => api.createForumCategory({ group_id, ...category }));
            if (!result.success) {
                setFailedCategory(category.name);
                onChanged();
                return result;
            }

            setDrafts((current) => current.filter((entry) => entry !== draft));
        }

        onChanged();
        return response;
    }

    return (
        <ForumForm label="Guardar grupo" onSave={save} onSaved={onSaved}>
            <label className="form-field">
                Nombre del grupo
                <input name="name" defaultValue={group?.name} required />
            </label>
            <label className="form-field">
                Posición
                <input name="position" type="number" defaultValue={group?.position ?? 0} required />
            </label>
            {drafts.map(function renderCategory(draft, index) {
                return (
                    <fieldset className="forum-category-draft" key={draft}>
                        <legend>Categoría nueva {index + 1}</legend>
                        <CategoryFields prefix={`category-${draft}-`} />
                        <button
                            type="button"
                            className="form-action-secondary"
                            onClick={() => setDrafts((current) => current.filter((entry) => entry !== draft))}
                        >
                            Quitar categoría
                        </button>
                    </fieldset>
                );
            })}
            <button type="button" className="form-action-secondary" onClick={addCategory}>
                Añadir categoría
            </button>
            {failedCategory && (
                <p role="status">
                    El grupo se guardó. Puedes corregir «{failedCategory}» y volver a guardar las categorías pendientes.
                </p>
            )}
        </ForumForm>
    );
}

export default function ForumStructureForm(props: ForumStructureFormProps) {
    return "category" in props ? <CategoryForm {...props} /> : <GroupForm {...props} />;
}
