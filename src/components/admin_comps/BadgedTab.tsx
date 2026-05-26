import { Badge } from "@mui/material";
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useAuth } from "../../context/AuthContext";
import { firedb } from "../../service/firebase/firebase_service";

export const BadgedTab = () => {
    const { user } = useAuth();
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!user?.id) {
            return;
        }

        const notificationQuery = query(
            collection(firedb, "notification"),
            where("type", "==", "LEAVE_REQUEST"),
            where("managerId", "==", user.id),
            where("isRead", "==", false)
        );

        const unsubscribe = onSnapshot(notificationQuery, (snapshot) => {
            setCount(snapshot.docs.length);
        });

        return () => unsubscribe();
    }, [user]);

    return (
      <Badge badgeContent={count} color="error">
        <NotificationsIcon />
      </Badge>
    );
};