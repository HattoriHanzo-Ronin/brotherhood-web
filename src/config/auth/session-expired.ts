import type { ApiResponse } from "../../types/api/api-response";

const SESSION_EXPIRED: ApiResponse<never> = {
    success: false,
    error: { code: "AUTHENTICATION_REQUIRED", message: "Vuelve a iniciar sesión.", status: 401 }
};

export default SESSION_EXPIRED;
