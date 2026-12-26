import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
    const { API_BROTHERHOOD_TARGET } = loadEnv(mode, process.cwd(), "API_BROTHERHOOD_");
    const target = API_BROTHERHOOD_TARGET || "http://127.0.0.1:3000";
    const proxy = {
        "^/(auth|users|cvz-clan-members|forum-groups|forum-categories|forum-threads|forum-posts|town-characters|gifts|cvz-events|squad-cats|squad-cat-skins|socket-sessions|logs)(?:/|\\?|$)":
            target,
        "^/events/": { target, ws: true, changeOrigin: true }
    };

    return {
        plugins: [react()],
        server: { proxy },
        preview: { proxy }
    };
});
