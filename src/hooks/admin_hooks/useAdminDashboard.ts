/* eslint-disable @typescript-eslint/no-explicit-any */
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { firedb } from "../../service/firebase/firebase_service";
import { useAuth } from "../../context/AuthContext";

export const useAdminDashboard = () => {

    // ^ live updates on the user context, use firestore live update directly in the client
    // * for list of leave requests for this manager
    // * update pendingLeaveCount using the live list of leaves

    // INIT
    const { user } = useAuth();

    // STATES
    // * update pendingLeaveCount using the live list of leaves from context
    const [pendLevCount, setPendLevCount] = useState(0);
    const [activeLeaves, setActiveLeaves] = useState(0);
    const [activeMembers, setActiveMembers] = useState(0);
    const [leaveRequests, setLeaveRequests] = useState<
        {
            id: string,
            status: any,
            startDate: any,
            endDate: any,
            dateAdded: any,
            departmentId: any,
            leaveTypeId: any,
            employeeId: any,
        }[]
    >([]);
    const [notifications, setNotifications] = useState<
        {
            id: string
            isRead: boolean,
            type: string,
            dateAdded: any,
            leaveRequestId: string,
            employeeId: string,
            managerId: string,
        }[]>([]);
    const [conflictLogs, setConflictLogs] = useState<ConflictLog[]>([])


    // ^ EFFECTS
    // * SUBSCRIBE TO LEAVE_REQUEST DOC
    useEffect(() => {
        // Subscribe to Firestore collection
        // subscribe to leave request, when it changes get all requests, filter by department id of the current manager
        const unsubscribe = onSnapshot(collection(firedb, "leaverequest"), (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                status: doc.data()["status"],
                startDate: doc.data()["startDate"],
                endDate: doc.data()["endDate"],
                departmentId: doc.data()["departmentId"],
                leaveTypeId: doc.data()["leaveTypeId"],
                employeeId: doc.data()["employeeId"],
                dateAdded: doc.data()["dateAdded"],
            }));

            if (user && user.departmentId) {

                const count = data
                    .filter(
                        (val) => {

                            return val.departmentId === user.departmentId && val.status === "PENDING";
                        }
                    )
                    .length;

                const lr_arr = data
                    .filter(
                        (val) => {
                            return val.departmentId === user.departmentId
                        }
                    )

                setPendLevCount(count);
                setLeaveRequests(lr_arr);

            }
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, [user]);

    // * SUBSCRIBE TO EMPLOYEE DOC
    useEffect(() => {
        // Subscribe to Firestore collection
        // subscribe to leave request, when it changes get all requests, filter by department id of the current manager
        const unsubscribe = onSnapshot(collection(firedb, "employee"), (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                departmentId: doc.data()["departmentId"],
                status: doc.data()["status"],
            }));

            if (user && user.departmentId) {

                const total_number = data
                    .filter(
                        (val) => {
                            return val.departmentId === user.departmentId
                        }
                    )
                    .length;

                const count = data
                    .filter(
                        (val) => {
                            return val?.departmentId === user.departmentId && val.status === "active";
                        }
                    )
                    .length;

                setActiveMembers(count);
                setActiveLeaves(total_number - count);

            }
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, [user]);

    // * SUBSCRIBE TO NOTIFICATION DOC
    useEffect(() => {
        const unsubscribe = onSnapshot(collection(firedb, "notification"), (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                isRead: doc.data()["isRead"],
                type: doc.data()["type"],
                dateAdded: doc.data()["dateAdded"],
                leaveRequestId: doc.data()["leaveRequestId"],
                employeeId: doc.data()["employeeId"],
                managerId: doc.data()["managerId"],
            }));

            if (user && user.departmentId) {

                const arr = data
                    .filter(
                        (val) => {
                            return val.managerId === user.id && val.type === "LEAVE_REQUEST"
                        }
                    );

                console.log("lenngth: " + arr.length);


                setNotifications(arr);

            }
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, [user]);

    // * SUBSCRIBE TO CONFLICT LOG
    useEffect(() => {
        if (!user || !user?.id || !user?.departmentId) return;

        const unsubscribe = onSnapshot(collection(firedb, "conflictlog"), (snapshot) => {
            const data: ConflictLog[] = snapshot.docs.map((doc) => {
                const d = doc.data();
                return {
                    id: doc.id,
                    conflictProbability: d["conflictProbability"],
                    conflict: d["conflict"],
                    conflictReasons: d["conflictReasons"] || [],
                    recommendedStartDate: d["recommendedStartDate"],
                    recommendedEndDate: d["recommendedEndDate"],
                    dateAdded: d["dateAdded"] ? d["dateAdded"].toDate() : new Date(),
                    employeeId: d["employeeId"],
                    managerId: d["managerId"],
                    departmentId: d["departmentId"],
                };
            });

            // Filter by managerId and departmentId
            const filtered = data.filter(
                (log) => log.managerId === user?.id && user?.departmentId === log.departmentId
            );

            setConflictLogs(filtered);
        });

        return () => unsubscribe();
    }, [user, user?.id, user?.departmentId]);

    useEffect(
        () => {
            console.log(JSON.stringify(conflictLogs));
            
        },
        [conflictLogs]
    )

    return {
        pendLevCount, activeMembers, activeLeaves, leaveRequests,
        requests: leaveRequests,
        notifications, conflictLogs
    }
}

export interface ConflictLog {
    id: string;
    conflictProbability: number;
    conflict: boolean;
    conflictReasons: string[];
    recommendedStartDate?: string;
    recommendedEndDate?: string;
    dateAdded: Date;
    employeeId?: string;
    managerId?: string;
    departmentId?: string;
}