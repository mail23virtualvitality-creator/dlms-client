import api from "./api";

// ^ MARK NOTIFICATION AS READ
export const markAsReadService = async (
    id: string
) => {

    try {

        await api.post(
            "/notification/read",
            {
                id
            },
            {
                headers: {
                    "Content-Type": "application/json"
                },
                timeout: 3000
            }
        )
        
    } catch (error) {
        console.error(error);
    }
}