import { useState } from "react";
import { useOutletContext } from "react-router";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import SOCKET_ENTITY from "../config/socket/socket-entity";
import useApiList from "../hooks/use-api-list";
import type { UserRecord } from "../types/users/user-record";
import type ApiUtils from "../utils/api-utils";
import NameSearch from "../components/name-search";
import ApiFeedback from "../components/api-feedback";
import { useOperationContext } from "../components/operation-provider";
import "../styles/pages/admin-users-page.css";

function getUsers(api: ApiUtils) {
    return api.getUsers();
}

function getUsername({ username }: UserRecord): string {
    return username;
}

function UsersManagement() {
    const searchTarget = useOutletContext<HTMLDivElement | null>();
    const { result } = useApiList(SOCKET_ENTITY.users, getUsers);
    const [users, setUsers] = useState<readonly UserRecord[]>([]);

    if (!result) {
        return (
            <>
                <NameSearch getName={getUsername} onResultsChange={setUsers} target={searchTarget} />
                <p role="status">Cargando usuarios…</p>
            </>
        );
    }

    if (!result.success) {
        return <ApiFeedback error={result.error} />;
    }

    return (
        <>
            <NameSearch items={result.data} getName={getUsername} onResultsChange={setUsers} target={searchTarget} />
            {users.length ? (
                <ul className="admin-users-list" role="list">
                    {users.map(function renderUser(user) {
                        const { id, username, active, roles, scope: userScope } = user;
                        return (
                            <li key={id} className="admin-user">
                                <div>
                                    <h2>{username}</h2>
                                    <p>{active ? "Activa" : "Inactiva"}</p>
                                    {roles && <p>Roles: {roles.join(", ")}</p>}
                                    {userScope?.length ? <p>Ámbito: {userScope.join(", ")}</p> : null}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p role="status">
                    {result.data.length
                        ? "No hay usuarios que coincidan."
                        : "No hay usuarios en tu ámbito de administración."}
                </p>
            )}
        </>
    );
}

export default function AdminUsersPage() {
    const { user } = useOperationContext();

    if (!user) {
        return null;
    }

    return (
        <section className="admin-users-page">
            <h1>{NAVIGATION_ROUTES.ADMIN_USERS.label}</h1>
            <UsersManagement key={`${user.id}:${user.scope?.join(",") ?? ""}`} />
        </section>
    );
}
