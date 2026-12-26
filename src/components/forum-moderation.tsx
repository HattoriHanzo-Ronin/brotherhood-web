import useFormSubmission from "../hooks/use-form-submission";
import type { ForumModerationProps } from "../types/forum/forum";
import ApiFeedback from "./api-feedback";
import ForumDelete from "./forum-delete";
import { useOperationContext } from "./operation-provider";

export default function ForumModeration(props: ForumModerationProps) {
    const { restricted, toggleLabel, toggle, onChanged, deletion } = props;
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();

    async function changeRestriction() {
        const response = await submit(() => executeApiRequest(toggle));
        if (response.success) {
            onChanged();
        }
    }

    return (
        <div className="forum-moderation">
            <div className="forum-actions">
                <button
                    className="form-action-secondary forum-icon-button"
                    type="button"
                    aria-label={toggleLabel}
                    title={toggleLabel}
                    data-restricted={restricted}
                    disabled={isSubmitting}
                    onClick={() => void changeRestriction()}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <rect x="5" y="10" width="14" height="11" rx="2" />
                        <path d={restricted ? "M8 10V7a4 4 0 0 1 8 0v3" : "M8 10V7a4 4 0 0 1 7.7-1.5"} />
                        <path d="M12 14v3" />
                    </svg>
                </button>
                <ForumDelete {...deletion} iconOnly disabled={isSubmitting} />
            </div>
            <ApiFeedback error={error} />
        </div>
    );
}
