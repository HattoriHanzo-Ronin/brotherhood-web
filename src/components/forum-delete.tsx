import { useState } from "react";
import type { ForumDeleteProps } from "../types/forum/forum";
import DeleteDialog from "./delete-dialog";
import { useOperationContext } from "./operation-provider";

export default function ForumDelete(props: ForumDeleteProps) {
    const { label, confirmation, request, onDeleted, iconOnly, disabled } = props;
    const { executeApiRequest } = useOperationContext();
    const [isConfirming, setIsConfirming] = useState<boolean>(false);

    async function remove() {
        const response = await executeApiRequest(request);
        if (response.success) {
            onDeleted();
        }

        return response;
    }

    return (
        <>
            <button
                type="button"
                className={`form-action-secondary form-action-danger${iconOnly ? " forum-icon-button" : ""}`}
                aria-label={iconOnly ? label : undefined}
                title={iconOnly ? label : undefined}
                aria-haspopup="dialog"
                disabled={disabled}
                onClick={() => setIsConfirming(true)}
            >
                {iconOnly ? (
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M3 6h18M9 6V3h6v3m4 0-1 14H6L5 6m5 4v6m4-6v6" />
                    </svg>
                ) : (
                    label
                )}
            </button>
            {isConfirming && (
                <DeleteDialog
                    title={label}
                    description={confirmation}
                    onCancel={() => setIsConfirming(false)}
                    onConfirm={remove}
                />
            )}
        </>
    );
}
