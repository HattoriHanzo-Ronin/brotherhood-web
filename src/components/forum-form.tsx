import { useRef, useState } from "react";
import type { SubmitEvent } from "react";
import type { ApiSuccess } from "../types/api/api-response";
import type { ForumFormProps } from "../types/forum/forum";
import ForumImageUtils from "../utils/forum-image-utils";
import type { ForumImageFailure } from "../types/forum/forum-image";
import useFormSubmission from "../hooks/use-form-submission";
import ApiFeedback from "./api-feedback";
import { useOperationContext } from "./operation-provider";

export default function ForumForm<T>(props: ForumFormProps<T>) {
    const { children, label, onSave, onSaved, disabled, imagePost } = props;
    const { executeApiRequest } = useOperationContext();
    const { isSubmitting, error, submit } = useFormSubmission();
    const saved = useRef<ApiSuccess<T> | null>(null);
    const pending = useRef<File[]>([]);
    const imageKeys = useRef<Map<File, string>>(new Map());
    const imageContent = useRef<string>("");
    const storedContent = useRef<string>("");
    const postId = useRef<string | null>(null);
    const [hasSaved, setHasSaved] = useState<boolean>(false);
    const [failures, setFailures] = useState<readonly ForumImageFailure[]>([]);

    async function save(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting || disabled) {
            return;
        }

        const form = event.currentTarget;
        const data = new FormData(form);
        await submit(async function persist() {
            if (!saved.current) {
                const response = await onSave(data);
                if (!response.success) {
                    return response;
                }

                saved.current = response;
                pending.current = data
                    .getAll("images")
                    .filter((file): file is File => file instanceof File && file.size > 0);
                const keys = data.getAll("imageKeys").map(String);
                imageKeys.current = new Map(pending.current.map((file, index) => [file, keys[index] ?? ""]));
                imageContent.current = String(data.get("content") ?? "");
                storedContent.current = imageContent.current;
                setHasSaved(true);
            }

            if (imagePost && (pending.current.length || imageContent.current !== storedContent.current)) {
                if (!postId.current) {
                    const target = await imagePost(saved.current.data);
                    if (!target.success) {
                        return target;
                    }

                    postId.current = target.data.id;
                }

                const id = postId.current;
                const failed: ForumImageFailure[] = [];
                for (const file of pending.current) {
                    const response = await executeApiRequest((api) => api.uploadForumImage({ id, file }));
                    if (!response.success) {
                        failed.push({ file, message: response.error.message });
                    } else {
                        const key = imageKeys.current.get(file);
                        if (key) {
                            imageContent.current = ForumImageUtils.resolve(imageContent.current, key, response.data);
                        }
                    }
                }

                pending.current = failed.map(({ file }) => file);
                setFailures(failed);
                if (imageContent.current !== storedContent.current) {
                    const content = imageContent.current;
                    const updated = await executeApiRequest((api) => api.updateForumPost({ id, changes: { content } }));
                    if (!updated.success) {
                        return updated;
                    }

                    storedContent.current = content;
                }

                if (failed.length) {
                    return {
                        success: false,
                        error: { code: "IMAGE_UPLOAD_FAILED", message: "Algunas imágenes no se pudieron subir." }
                    } as const;
                }
            }

            const response = saved.current;
            saved.current = null;
            postId.current = null;
            setHasSaved(false);
            setFailures([]);
            form.reset();
            onSaved?.();
            return response;
        });
    }

    return (
        <form className="form-panel forum-form" onSubmit={(event) => void save(event)}>
            <fieldset disabled={disabled || isSubmitting || hasSaved} inert={isSubmitting || hasSaved}>
                {children}
            </fieldset>
            {hasSaved && <p role="status">Mensaje guardado. Puedes reintentar las imágenes pendientes.</p>}
            {failures.length > 0 && (
                <ul className="forum-upload-errors">
                    {failures.map(function renderFailure({ file, message }, index) {
                        return (
                            <li key={index}>
                                {file.name}: {message}
                            </li>
                        );
                    })}
                </ul>
            )}
            <button className="form-action" type="submit" disabled={disabled || isSubmitting}>
                {hasSaved ? "Reintentar imágenes" : label}
            </button>
            <ApiFeedback error={error} />
        </form>
    );
}
