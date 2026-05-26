import { Outlet } from "react-router-dom";
import Footer from "../components/general/Footer";


export const AdminLayout = () => {



    return (
        <>
            <Outlet />
            <Footer />
        </>
    );
};