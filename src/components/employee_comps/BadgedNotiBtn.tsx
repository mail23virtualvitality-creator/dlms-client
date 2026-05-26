import { Badge, Button } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import { firedb } from "../../service/firebase/firebase_service";
import { collection, onSnapshot, query, where } from "firebase/firestore";

export const BadgedNotiBtn = (
    {
        handleOpenMenu
    }: {
        handleOpenMenu: (event: React.MouseEvent<HTMLElement>) => void
    }
) => {
    const { user } = useAuth();
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!user?.id) {
            return;
        }

        const notificationQuery = query(
            collection(firedb, "notification"),
            where("type", "==", "LEAVE_RESPONSE"),
            where("employeeId", "==", user.id),
            where("isRead", "==", false)
        );

        const unsubscribe = onSnapshot(notificationQuery, (snapshot) => {
            setCount(snapshot.docs.length);
        });

        return () => unsubscribe();
    }, [user]);

    return (
        <>
            <Badge badgeContent={count} color="error">
                <Button
                    variant="contained"
                    startIcon={<NotificationsIcon />}
                    onClick={handleOpenMenu}
                    sx={{
                        textTransform: "none",
                        backgroundColor: primaryColor,
                        color: "#fff",
                        boxShadow: "none",
                        '&:hover': { backgroundColor: "#e66800" },
                    }}
                >
                    Notifications
                </Button>
            </Badge>
        </>
    );
};

const primaryColor = "#ff7300";