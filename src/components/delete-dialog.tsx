import useFormSubmission from "../hooks/use-form-submission";
import type { DeleteDialogProps } from "../types/forms/app-dialog";
import ApiFeedback from "./api-feedback";
import AppDialog from "./app-dialog";

export default function DeleteDialog(props: DeleteDialogProps) {
    const { title, description, onCancel, onConfirm } = props;
    const { error, isSubmitting, submit } = useFormSubmission();

    async function confirm() {
        if (isSubmitting) {
            return;
        }

        const result = await submit(onConfirm);
        if (result.success) {
            onCancel();
        }
    }

    return (
        <AppDialog title={title} description={description} onCancel={onCancel} isSubmitting={isSubmitting}>
            <ApiFeedback error={error} />
            <div className="form-actions confirmation-actions">
                <button className="form-action-secondary" type="button" disabled={isSubmitting} onClick={onCancel}>
                    Cancelar
                </button>
                <button
                    className="form-action-secondary form-action-danger confirmation-danger"
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void confirm()}
                >
                    {isSubmitting ? "Eliminando…" : title}
                </button>
            </div>
        </AppDialog>
    );
}
