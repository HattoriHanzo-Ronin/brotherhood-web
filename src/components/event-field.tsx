import { useId, useState } from "react";
import { createPortal } from "react-dom";
import useApiList from "../hooks/use-api-list";
import type { EventAction, EventFieldProps, GameEvent } from "../types/events/event";
import type ApiUtils from "../utils/api-utils";
import ApiFeedback from "./api-feedback";
import EventEditor from "./event-editor";
import "../styles/components/event-editor.css";

function getEvents(api: ApiUtils) {
    return api.getEvents();
}

export default function EventField(props: EventFieldProps) {
    const { event, manual, error, onEventSaved } = props;
    const id = useId();
    const { result, updateItems, refreshItems } = useApiList<GameEvent>(null, getEvents);
    const [selected, setSelected] = useState<string>(event?.id ?? (manual ? "unchanged" : ""));
    const [savedEvent, setSavedEvent] = useState<GameEvent | null>(null);
    const [action, setAction] = useState<EventAction | null>(null);
    const events = result?.success ? result.data : [];
    const editorTarget = action ? document.querySelector(".app-shell") : null;
    const selectedEvent =
        events.find(({ id: eventId }) => eventId === selected) ??
        (savedEvent?.id === selected ? savedEvent : undefined) ??
        (event?.id === selected ? event : undefined);

    function saveEvent(saved: GameEvent) {
        updateItems(function updateEvents(current) {
            return [...current.filter(({ id: eventId }) => eventId !== saved.id), saved].toSorted(
                function compareEvents(left, right) {
                    return (
                        left.start_date.localeCompare(right.start_date) ||
                        left.name.localeCompare(right.name) ||
                        left.id.localeCompare(right.id)
                    );
                }
            );
        });
        setSavedEvent(saved);
        setSelected(saved.id);
        setAction(null);
        onEventSaved(saved);
    }

    return (
        <div className="form-field event-field">
            <label htmlFor={id}>Evento</label>
            <select
                id={id}
                name="event_id"
                value={selected}
                onChange={({ currentTarget: { value } }) => setSelected(value)}
            >
                {manual && <option value="unchanged">Sin cambios</option>}
                <option value="">Sin evento</option>
                {selectedEvent && !events.some(({ id: eventId }) => eventId === selectedEvent.id) && (
                    <option value={selectedEvent.id}>
                        {selectedEvent.name} ({selectedEvent.start_date} – {selectedEvent.end_date})
                    </option>
                )}
                {events.map(function renderEvent({ id: eventId, name, start_date, end_date }) {
                    return (
                        <option key={eventId} value={eventId}>
                            {name} ({start_date} – {end_date})
                        </option>
                    );
                })}
            </select>
            {!result && <p className="form-notice">Cargando eventos…</p>}
            {result && !result.success && (
                <>
                    <ApiFeedback error={result.error} />
                    <button className="form-action-secondary" type="button" onClick={refreshItems}>
                        Reintentar eventos
                    </button>
                </>
            )}
            <ApiFeedback error={error} field="event_id" />
            <div className="form-actions">
                <button className="form-action-secondary" type="button" onClick={() => setAction({})}>
                    Nuevo evento
                </button>
                <button
                    className="form-action-secondary"
                    type="button"
                    disabled={!selectedEvent}
                    onClick={() => setAction({ event: selectedEvent })}
                >
                    Editar evento compartido
                </button>
            </div>
            {action &&
                editorTarget &&
                createPortal(
                    <EventEditor
                        key={action.event?.id ?? "new"}
                        event={action.event}
                        onSaved={saveEvent}
                        onCancel={() => setAction(null)}
                    />,
                    editorTarget
                )}
        </div>
    );
}
