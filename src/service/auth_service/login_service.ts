// src/api/authService.ts
import api from "./../api";

interface LoginPayload {
  email: string;
  password: string;
}

export const login = async (payload: LoginPayload) => {

    try {
        
        const response = await api.post(
                "/auth/login", 
                payload,
                {
                    headers: {
                        "Content-Type": "application/json"
                    },
                    timeout: 5000
                }
            );
        
        return response.data;
    } catch (error) {
        console.error("error: " + error);
        return {code: 401, error: "Something went wrong, please try again later!"}
    }
};
