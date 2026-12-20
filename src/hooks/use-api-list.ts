import { useCallback, useEffect, useRef, useState } from "react";
import { useOperationContext } from "../components/operation-provider";
import type { ApiResponse } from "../types/api/api-response";
import type { SocketEntity, SocketSignal } from "../types/socket/socket-session";
import type { ApiOperation } from "../types/operation/operation-context";

export default function useApiList<T>(entity: SocketEntity | null, request: ApiOperation<T[]> | null) {
    const { executeApiRequest, subscribeToSocket } = useOperationContext();
    const [result, setResult] = useState<ApiResponse<T[]> | null>(null);
    const reload = useRef<(() => void) | null>(null);
    const mutationRevision = useRef(0);
    const appliedVersion = useRef<string | undefined>(undefined);

    useEffect(
        function subscribeToList() {
            if (!request) {
                return undefined;
            }

            const listRequest = request;
            let active = true;
            let loading = false;
            let queued = false;
            appliedVersion.current = undefined;

            async function load() {
                loading = true;
                const revision = mutationRevision.current;
                const response = await executeApiRequest(listRequest);
                if (!active) {
                    return;
                }

                loading = false;
                if (revision === mutationRevision.current) {
                    appliedVersion.current = response.success ? response.version : undefined;
                    setResult(response);
                }

                if (queued) {
                    queued = false;
                    void load();
                }
            }

            function onChange(signal?: SocketSignal) {
                if (signal && "version" in signal && signal.version === appliedVersion.current) {
                    return;
                }

                if (loading) {
                    queued = true;
                    return;
                }

                void load();
            }

            reload.current = onChange;
            const unsubscribe = entity ? subscribeToSocket({ entity, notify: onChange }) : undefined;
            if (!loading) {
                void load();
            }

            return () => {
                active = false;
                unsubscribe?.();
                reload.current = null;
            };
        },
        [entity, executeApiRequest, request, subscribeToSocket]
    );

    function updateItems(update: (items: T[]) => T[]) {
        mutationRevision.current++;
        appliedVersion.current = undefined;
        setResult((current) => {
            if (!current?.success) {
                return current;
            }

            return { ...current, data: update(current.data), version: undefined };
        });
        reload.current?.();
    }

    const refreshItems = useCallback(() => {
        reload.current?.();
    }, []);

    return { result, updateItems, refreshItems };
}
