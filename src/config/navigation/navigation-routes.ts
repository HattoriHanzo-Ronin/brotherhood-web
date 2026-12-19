const NAVIGATION_ROUTES = Object.freeze({
    HOME: { path: "/", label: "Inicio" },
    CAT_VS_ZOMBIES: { path: "/cat-vs-zombies", label: "CatVsZombies" },
    LOGIN: { path: "/login", label: "Iniciar sesión" }
} as const);
export default NAVIGATION_ROUTES;
