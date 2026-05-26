import { Outlet } from "react-router-dom";
import ResponsiveAppBar from "../components/general/ResponsiveAppBar";
import Footer from "../components/general/Footer";


export const EmployeeLayout = () => {



    return (
        <>
            <ResponsiveAppBar />
            <Outlet />
            <Footer />
        </>
    );
};