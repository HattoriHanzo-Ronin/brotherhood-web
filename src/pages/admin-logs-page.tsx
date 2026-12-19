import { useEffect, useRef, useState } from "react";
import ApiFeedback from "../components/api-feedback";
import { useOperationContext } from "../components/operation-provider";
import LOG_LEVEL from "../config/logs/log-level";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import type { ApiResponse, ApiSuccess } from "../types/api/api-response";
import type { LogLevel, LogPage } from "../types/logs/log-record";
import type { LogEntryProps, LogPageResult } from "../types/logs/log-view";
import "../styles/pages/admin-logs-page.css";

const LEVELS = Object.values(LOG_LEVEL);

function renderOption(option: string) {
    return (
        <option key={option} value={option}>
            {option}
        </option>
    );
}

function LogEntry(props: LogEntryProps) {
    const { timestamp, level, service, source, event, message, context, httpPath, error } = props.record;

    return (
        <li className="log-entry">
            <div className="log-entry-heading">
                <time dateTime={timestamp}>{timestamp}</time>
                <span className="log-level" data-level={level}>
                    {level}
                </span>
            </div>
            <p className="log-message">{message}</p>
            <dl className="log-metadata">
                <div>
                    <dt>Servicio</dt>
                    <dd>{service}</dd>
                </div>
                <div>
                    <dt>Origen</dt>
                    <dd>{source}</dd>
                </div>
                <div>
                    <dt>Evento</dt>
                    <dd>{event}</dd>
                </div>
                {httpPath && (
                    <div>
                        <dt>Ruta</dt>
                        <dd>{httpPath}</dd>
                    </div>
                )}
            </dl>
            {context !== undefined && (
                <details>
                    <summary>Contexto</summary>
                    <pre>{context}</pre>
                </details>
            )}
            {error !== undefined && (
                <details>
                    <summary>Error</summary>
                    <pre>{JSON.stringify(error, null, 2)}</pre>
                </details>
            )}
        </li>
    );
}

export default function AdminLogsPage() {
    const { executeApiRequest, user } = useOperationContext();
    const [dates, setDates] = useState<ApiResponse<string[]> | null>(null);
    const [reading, setReading] = useState<LogPageResult | null>(null);
    const [date, setDate] = useState<string>("");
    const [level, setLevel] = useState<LogLevel | undefined>(undefined);
    const [page, setPage] = useState<number>(1);
    const [refresh, setRefresh] = useState<number>(0);
    const cache = useRef(new Map<string, ApiSuccess<LogPage>>());

    const options = dates?.success ? dates.data : [];
    const selectedDate = options.includes(date) ? date : (options[0] ?? "");
    const selectedPage = date === selectedDate ? page : 1;
    const owner = user?.id;
    const key = JSON.stringify([owner, selectedDate, selectedPage, level]);
    const result = reading?.key === key ? reading.response : undefined;

    useEffect(() => {
        let active = true;
        void executeApiRequest((api) => api.getLogDates()).then((response) => {
            if (active) {
                setDates(response);
            }
        });

        return () => {
            active = false;
        };
    }, [executeApiRequest, owner, refresh]);

    useEffect(
        function loadLogPage() {
            if (!selectedDate) {
                return undefined;
            }

            let active = true;
            const cached = cache.current.get(key);

            async function load() {
                const query = { date: selectedDate, page: selectedPage, level, cached };
                const response = await executeApiRequest((api) => api.getLogPage(query));
                if (!active) {
                    return;
                }

                if (response.success) {
                    cache.current.set(key, response);
                    const lastPage = Math.max(response.data.totalPages, 1);
                    if (selectedPage > lastPage) {
                        setPage(lastPage);
                        return;
                    }
                }

                setReading({ key, response });
            }

            void load();

            return () => {
                active = false;
            };
        },
        [executeApiRequest, key, level, refresh, selectedDate, selectedPage]
    );

    function changePage(targetPage: number) {
        setDate(selectedDate);
        setPage(targetPage);
    }

    return (
        <section className="admin-logs-page">
            <h1>{NAVIGATION_ROUTES.ADMIN_LOGS.label}</h1>
            <div className="log-filters">
                <div className="form-field">
                    <label htmlFor="log-date">Fecha UTC</label>
                    <select
                        id="log-date"
                        value={selectedDate}
                        disabled={!options.length}
                        onChange={({ currentTarget: { value } }) => {
                            setDate(value);
                            setPage(1);
                        }}
                    >
                        {!options.length && <option value="">Sin fechas disponibles</option>}
                        {options.map(renderOption)}
                    </select>
                </div>
                <div className="form-field">
                    <label htmlFor="log-level">Nivel</label>
                    <select
                        id="log-level"
                        value={level ?? ""}
                        disabled={!selectedDate}
                        onChange={({ currentTarget: { value } }) => {
                            setLevel(LEVELS.find((option) => option === value));
                            setPage(1);
                        }}
                    >
                        <option value="">Todos</option>
                        {LEVELS.map(renderOption)}
                    </select>
                </div>
                <button
                    className="form-action-secondary"
                    type="button"
                    onClick={() => setRefresh((value) => value + 1)}
                >
                    Actualizar
                </button>
            </div>
            {!dates && <p role="status">Cargando fechas…</p>}
            {dates?.success === false && <ApiFeedback error={dates.error} />}
            {dates?.success && !options.length && <p>No hay archivos de logs.</p>}
            {selectedDate && !result && <p role="status">Cargando registros…</p>}
            {result?.success === false && <ApiFeedback error={result.error} />}
            {result?.success && (
                <>
                    {result.data.records.length ? (
                        <ul className="log-entries" role="list">
                            {result.data.records.map(function renderRecord(record, index) {
                                return <LogEntry key={`${record.timestamp}:${index}`} record={record} />;
                            })}
                        </ul>
                    ) : (
                        <p>No hay registros para estos filtros.</p>
                    )}
                    {result.data.totalPages > 1 && (
                        <nav className="log-pagination" aria-label="Paginación de logs">
                            <button
                                className="form-action-secondary"
                                type="button"
                                disabled={selectedPage <= 1}
                                onClick={() => changePage(selectedPage - 1)}
                            >
                                Anterior
                            </button>
                            <span>
                                Página {selectedPage} de {result.data.totalPages}
                            </span>
                            <button
                                className="form-action-secondary"
                                type="button"
                                disabled={result.data.nextPage === null}
                                onClick={() => changePage(result.data.nextPage ?? selectedPage)}
                            >
                                Siguiente
                            </button>
                        </nav>
                    )}
                </>
            )}
        </section>
    );
}
