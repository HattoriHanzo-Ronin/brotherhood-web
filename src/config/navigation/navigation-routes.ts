const NAVIGATION_ROUTES = Object.freeze({
    PORTAL: { path: "/", label: "Portal" },
    CAT_VS_ZOMBIES: { path: "/cat-vs-zombies", label: "CatVsZombies" },
    SQUAD_CATS: { path: "/cat-vs-zombies/squad-cats", label: "Gatos" },
    FORUM: { path: "/foro", label: "Foro" },
    LOGIN: { path: "/login", label: "Iniciar sesión" },
    SETTINGS: { path: "/settings", label: "Mi cuenta" },
    ADMIN_USERS: { path: "/admin/users", label: "Administrar usuarios" },
    ADMIN_LOGS: { path: "/admin/logs", label: "Logs" }
} as const);

export default NAVIGATION_ROUTES;
