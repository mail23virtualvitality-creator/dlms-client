import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

const Footer = () => {

  const { user } = useAuth();
  

  //  STATES
  const [role] = useState<"manager" | "employee">(user && user.role ? user.role : "manager");


  // Color scheme based on role
  const bgColor =
    role === "manager" ? "#2C3E99" : "#FF6600"; // Royal Blue vs Orange
  const textColor = "#FFFFFF"; // White text for clarity

  return (
    <footer
      className="d-flex justify-content-between align-items-center px-4 py-3"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      <span>© 2026 Digital Leave Management System</span>
      <span className="fw-bold">
        {role === "manager" ? "Manager Portal" : "Employee Portal"}
      </span>
    </footer>
  );
};

export default Footer;
