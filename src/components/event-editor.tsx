import { useEffect, useId, useRef } from "react";
import type { SubmitEvent } from "react";
import useFormSubmission from "../hooks/use-form-submission";
import type { CreateEventRequest, EventEditorProps } from "../types/events/event";
import UiUtils from "../utils/ui-utils";
import ApiFeedback from "./api-feedback";
import { useOperationContext } from "./operation-provider";

const EVENT_FIELDS = ["name", "start_date", "end_date"] as const;

export default function EventEditor(props: EventEditorProps) {
    const { event, onSaved, onCancel } = props;
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();
    const dialog = useRef<HTMLDialogElement>(null);
    const id = useId();

    useEffect(() => {
        const element = dialog.current;
        element?.showModal();
        return () => element?.close();
    }, []);

    async function handleSubmit(submission: SubmitEvent<HTMLFormElement>) {
        submission.preventDefault();
        submission.stopPropagation();
        const data = new FormData(submission.currentTarget);
        const name = UiUtils.readFormValue(data, "name").trim();
        const start_date = UiUtils.readFormValue(data, "start_date");
        const end_date = UiUtils.readFormValue(data, "end_date");
        const changes: Partial<CreateEventRequest> = {
            ...(!event || name !== event.name ? { name } : {}),
            ...(!event || start_date !== event.start_date ? { start_date } : {}),
            ...(!event || end_date !== event.end_date ? { end_date } : {})
        };
        if (event && !Object.keys(changes).length) {
            onCancel();
            return;
        }

        const result = await submit(function save() {
            return executeApiRequest(function saveEvent(api) {
                return event
                    ? api.updateEvent({ id: event.id, ...changes })
                    : api.createEvent({ name, start_date, end_date });
            });
        });
        if (result.success) {
            onSaved(result.data);
        }
    }

    return (
        <dialog
            className="event-editor-dialog"
            ref={dialog}
            aria-labelledby={`${id}-title`}
            onCancel={(cancellation) => {
                cancellation.preventDefault();
                if (!isSubmitting) {
                    onCancel();
                }
            }}
        >
            <form
                className="form-panel event-editor"
                noValidate
                onSubmit={(submission) => void handleSubmit(submission)}
            >
                <h2 id={`${id}-title`}>{event ? "Editar evento compartido" : "Nuevo evento"}</h2>
                <p className="form-notice">
                    El nombre y las fechas se comparten entre los personajes y gatos asociados. El evento se guarda por
                    separado. Ambos días están incluidos.
                </p>
                <fieldset className="event-editor-fields" disabled={isSubmitting}>
                    <div className="form-field">
                        <label htmlFor={`${id}-name`}>Nombre del evento</label>
                        <input id={`${id}-name`} name="name" defaultValue={event?.name} autoFocus />
                        <ApiFeedback error={error} field="name" />
                    </div>
                    <div className="event-editor-dates">
                        <div className="form-field">
                            <label htmlFor={`${id}-start`}>Fecha de inicio</label>
                            <input id={`${id}-start`} name="start_date" type="date" defaultValue={event?.start_date} />
                            <ApiFeedback error={error} field="start_date" />
                        </div>
                        <div className="form-field">
                            <label htmlFor={`${id}-end`}>Fecha de fin</label>
                            <input id={`${id}-end`} name="end_date" type="date" defaultValue={event?.end_date} />
                            <ApiFeedback error={error} field="end_date" />
                        </div>
                    </div>
                </fieldset>
                <ApiFeedback error={error} fields={EVENT_FIELDS} />
                <div className="form-actions">
                    <button className="form-action" type="submit" disabled={isSubmitting}>
                        Guardar evento
                    </button>
                    <button className="form-action-secondary" type="button" disabled={isSubmitting} onClick={onCancel}>
                        Cancelar evento
                    </button>
                </div>
            </form>
        </dialog>
    );
}
