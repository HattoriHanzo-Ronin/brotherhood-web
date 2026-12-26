import { useEffect, useEffectEvent, useState } from "react";
import type { ForumAttachmentProps } from "../types/forum/forum-image";
import type { ApiErrorResponse } from "../types/api/api-response";
import ApiFeedback from "./api-feedback";
import DeleteDialog from "./delete-dialog";
import { useOperationContext } from "./operation-provider";

export default function ForumAttachment(props: ForumAttachmentProps) {
    const { id, userId, imageId, canDelete, onChanged } = props;
    const { executeApiRequest } = useOperationContext();
    const [url, setUrl] = useState<string | null>(null);
    const [error, setError] = useState<ApiErrorResponse | null>(null);
    const [isDeleting, setIsDeleting] = useState<boolean>(false);

    const refreshMissing = useEffectEvent(onChanged);

    useEffect(() => {
        let active = true;
        let objectUrl: string | undefined;
        void executeApiRequest((api) => api.getForumImage({ id, userId, imageId })).then((response) => {
            if (!active) {
                return;
            }

            if (response.success) {
                objectUrl = URL.createObjectURL(response.data);
                setUrl(objectUrl);
            } else {
                setError(response.error);
                if (response.error.code === "FORUM_IMAGE_NOT_FOUND") {
                    refreshMissing();
                }
            }
        });
        return () => {
            active = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [executeApiRequest, id, userId, imageId]);

    return (
        <div className="forum-attachment">
            {url && (
                <a href={url} target="_blank" rel="noreferrer">
                    <img src={url} alt="Imagen adjunta al mensaje" />
                </a>
            )}
            <ApiFeedback error={error} />
            {canDelete && (
                <button
                    className="form-action-secondary form-action-danger"
                    type="button"
                    onClick={() => setIsDeleting(true)}
                >
                    Eliminar imagen
                </button>
            )}
            {isDeleting && (
                <DeleteDialog
                    title="Eliminar imagen"
                    description="¿Eliminar esta imagen del mensaje?"
                    onCancel={() => setIsDeleting(false)}
                    onConfirm={async () => {
                        const response = await executeApiRequest(function deleteImage(api) {
                            return api.deleteForumImage({ id, userId, imageId });
                        });
                        if (
                            response.success ||
                            (!response.success && response.error.code === "FORUM_IMAGE_NOT_FOUND")
                        ) {
                            onChanged();
                        }

                        return response;
                    }}
                />
            )}
        </div>
    );
}
