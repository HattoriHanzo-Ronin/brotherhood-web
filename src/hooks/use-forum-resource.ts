import { useEffect, useState } from "react";
import { useOperationContext } from "../components/operation-provider";
import type { ForumResource } from "../types/forum/forum";
import type { ApiOperation } from "../types/operation/operation-context";

export default function useForumResource<T>(request: ApiOperation<T>) {
    const { executeApiRequest, user } = useOperationContext();
    const userId = user?.id;
    const [resource, setResource] = useState<ForumResource<T> | null>(null);
    const [revision, setRevision] = useState<number>(0);

    useEffect(() => {
        let active = true;
        void executeApiRequest(request).then((result) => {
            if (active) {
                setResource({ request, userId, result });
            }
        });
        return () => {
            active = false;
        };
    }, [executeApiRequest, request, revision, userId]);

    const result = resource?.request === request && resource.userId === userId ? resource.result : null;
    return { result, refresh: () => setRevision((value) => value + 1) };
}
