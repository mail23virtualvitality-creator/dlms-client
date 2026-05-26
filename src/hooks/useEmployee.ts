import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { collection, doc, getDocs, onSnapshot, query } from "firebase/firestore";
import { firedb } from "../service/firebase/firebase_service";


export const useEmployee = () => {

    // ^ INIT
    const { user } = useAuth();

    // ^ STATES
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [department, setDepartment] = useState<Department | null>(null);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);

    // ^ EFFECTS
    // * SUBSCRIBE TO EMPLOYEE BY ID
    useEffect(
        () => {
            if (!user?.id) return;

            const ref = doc(firedb, "employee", user.id);

            const unsubscribe = onSnapshot(ref, (snapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.data();

                    const emp: Employee = {
                        id: snapshot.id,
                        name: data.name,
                        surname: data.surname,
                        employeeId: data.employeeId,
                        email: data.email,
                        password: data.password,
                        contact: data.contact,
                        role: data.role,
                        leaveBalance: data.leaveBalance,
                        status: data.status,
                        dateAdded: data.dateAdded?.toDate() ?? new Date(),
                        dateUpdated: data.dateUpdated?.toDate() ?? new Date(),
                        departmentId: data.departmentId,
                        leaveRequests: data.leaveRequests ?? [],
                    };

                    setEmployee(emp);
                } else {
                    setEmployee(null);
                }
            }
            );

            return () => unsubscribe();
        }, [user, user?.id]);

    // * SUBSCRIBE TO DEPARTMENT BY ID
    useEffect(() => {
        if (!user?.departmentId) return;

        const ref = doc(firedb, "department", user.departmentId);
        const unsubscribe = onSnapshot(ref, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.data();

                const dept: Department = {
                    id: snapshot.id,
                    name: data.name,
                    code: data.code,
                    description: data.description,
                    location: data.location,
                    numberOfEmployees: data.numberOfEmployees,
                    dateAdded: data.dateAdded?.toDate() ?? new Date(),
                    dateUpdated: data.dateUpdated?.toDate(),
                    managerId: data.managerId,
                    employees: data.employees,
                };

                setDepartment(dept);
            } else {
                setDepartment(null);
            }
        });

        return () => unsubscribe();
    }, [user, user?.departmentId]);

    // * SUBSCRIBE TO NOTIFICATIONS
    useEffect(() => {
        if (!user?.id) return;

        const ref = collection(firedb, "notification");
        const q = query(ref); // no Firestore filter here, we'll filter client-side

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const notis: Notification[] = snapshot.docs
                .map((doc) => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        type: data.type,
                        isRead: data.isRead,
                        dateAdded: data.dateAdded?.toDate() ?? new Date(),
                        dateUpdated: data.dateUpdated?.toDate() ?? new Date(),
                        managerId: data.managerId,
                        employeeId: data.employeeId,
                        leaveRequestId: data.leaveRequestId,
                    } as Notification;
                })
                // filter by employeeId and type
                .filter(
                    (n) => n.employeeId === user.id && n.type === "LEAVE_RESPONSE"
                )
                // sort by dateAdded (latest first)
                .sort((a, b) => b.dateAdded.getTime() - a.dateAdded.getTime());

            setNotifications(notis);
        });

        return () => unsubscribe();
    }, [user, user?.id]);

    // * SUBSCRIBE TO LEAVE REQUESTS
    useEffect(() => {
        if (!user?.id) return;

        const ref = collection(firedb, "leaverequest");
        const q = query(ref);

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const requests: LeaveRequest[] = snapshot.docs.map((doc) => {
                const data = doc.data();
                return {
                    id: doc.id,
                    status: data.status,
                    reason: data.reason,
                    response: data.response,
                    numberOfDays: data.numberOfDays,
                    startDate: data.startDate?.toDate() ?? new Date(),
                    endDate: data.endDate?.toDate(),
                    dateAdded: data.dateAdded?.toDate() ?? new Date(),
                    dateUpdated: data.dateUpdated?.toDate() ?? new Date(),
                    departmentId: data.departmentId,
                    employeeId: data.employeeId,
                    leaveTypeId: data.leaveTypeId,
                } as LeaveRequest;
            });

            requests.sort((a, b) => b.dateAdded.getTime() - a.dateAdded.getTime());

            setLeaveRequests(requests);

        });

        return () => unsubscribe();
    }, [user, user?.id]);

    // * FETCH LEAVE TYPES
    useEffect(() => {
        const fetchLeaveTypes = async () => {
            const ref = collection(firedb, "leavetype");
            const snapshot = await getDocs(ref);

            const types: LeaveType[] = snapshot.docs.map((doc) => {
                const data = doc.data();
                return {
                    id: doc.id,
                    type: data.type,
                    code: data.code,
                    description: data.description,
                    paid: data.paid,
                    maxDurationInDays: data.maxDurationInDays,
                    approvalRequired: data.approvalRequired,
                    documentRequired: data.documentRequired,
                    dateAdded: data.dateAdded?.toDate(),
                    dateUpdated: data.dateUpdated?.toDate(),
                };
            });

            setLeaveTypes(types);
        };

        fetchLeaveTypes();
    }, []);

    // ^ FUNCTIONS


    return {
        employee, department, notifications,
        leaveRequests, leaveTypes
    }
}

export interface Employee {
    id: string;
    name: string;
    surname: string;
    employeeId: string;
    email: string;
    password: string;
    contact: string;
    role: string;
    leaveBalance: number;
    status: "active" | "inactive";
    dateAdded: Date;
    dateUpdated: Date;
    departmentId: string;
    leaveRequests?: string[];
}
export interface Department {
    id: string;
    name: string;
    code: string;
    description: string;
    location: string;
    numberOfEmployees: number;
    dateAdded: Date;
    dateUpdated?: Date;
    managerId?: string;
    employees?: string;
}
export interface Notification {
    id: string;
    type: "LEAVE_REQUEST" | "LEAVE_RESPONSE";
    isRead: boolean;
    dateAdded: Date;
    dateUpdated: Date;
    managerId: string;
    employeeId: string;
    leaveRequestId: string;
}
export interface LeaveRequest {
    id: string;
    status: "APPROVED" | "REJECTED" | "PENDING";
    reason: string;
    response: string;
    numberOfDays: number;
    startDate: Date;
    endDate?: Date;
    dateAdded: Date;
    dateUpdated: Date;
    departmentId: string;
    employeeId: string;
    leaveTypeId: string;
}

export interface LeaveType {
    id: string;
    type: string;
    code: string;
    description: string;
    paid: boolean;
    maxDurationInDays: number;
    approvalRequired: boolean;
    documentRequired: boolean;
    dateAdded?: Date;
    dateUpdated?: Date;
}