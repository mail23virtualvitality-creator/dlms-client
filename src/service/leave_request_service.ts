import api from "./api";

// ^ CREATE LEAVE REQUEST
export const submitRequestService = async (
    employeeId: string,
    reason: string,
    leaveTypeId: string,
    numberOfDays: number,
    startDate: Date,
    endDate: Date
) => {

    try {

        await api
            .post(
                "/leave-ai/evaluate",
                {
                    employeeId,
                    leaveTypeId,
                    numberOfDays,
                    startDate
                },
                {
                    headers: {
                        "Content-Type": "application/json"
                    },
                    timeout: 1000000
                }
            )
        
        const res = await api
            .post(
                "/leaverequest/request",
                {
                    employeeId,
                    reason,
                    leaveTypeId,
                    numberOfDays,
                    startDate,
                    endDate
                },
                {
                    headers: {
                        "Content-Type": "application/json"
                    },
                    timeout: 5000
                }
            )

        return res.data;

    } catch (error) {
        console.error(error);
        return {
            error
        }
    }
}

// ^ UPDATE LEAVE REQUEST
export const updateLeaveRequestService = async (
    id: string,
    status: "APPROVED" | "REJECTED",
    response: string
) => {

    try {

        const res = await api
            .post(
                "/leaverequest/response",
                {
                    id, status, response
                },
                {
                    headers: {
                        "Content-Type": "application/json"
                    },
                    timeout: 5000
                }
            )

        return res.data;

    } catch (error) {
        console.error(error);

    }
}