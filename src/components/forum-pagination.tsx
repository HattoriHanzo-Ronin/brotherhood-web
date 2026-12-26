import type { ForumPaginationProps } from "../types/forum/forum";

export default function ForumPagination(props: ForumPaginationProps) {
    const { page, total, limit, onPage } = props;
    const pages = Math.max(1, Math.ceil(total / limit));
    if (pages === 1 && page === 1) {
        return null;
    }

    return (
        <nav className="forum-toolbar" aria-label="Paginación">
            <button
                className="form-action-secondary"
                disabled={page === 1}
                onClick={() => onPage(Math.min(page - 1, pages))}
            >
                Anterior
            </button>
            <span>
                Página {page} de {pages}
            </span>
            <button className="form-action-secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>
                Siguiente
            </button>
        </nav>
    );
}
