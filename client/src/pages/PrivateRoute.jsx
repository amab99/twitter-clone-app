import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { UserContext } from "../hooks/authentication/UserContext";
import DashBoardLayout from "../layouts/dashboard/DashBoardLayout";

/**
 * PrivateRoute component.
 *
 * - Protects routes by checking user authentication status.
 * - If the user is authenticated, renders the specified component inside the `DashBoardLayout`.
 * - If the user is not authenticated, redirects to the login page.
 *
 * @param {Object} props - The component props.
 * @param {React.ComponentType} props.component - The component to render if the user is authenticated.
 * @returns {JSX.Element} The private route component.
 */
const PrivateRoute = ({ component: Component }) => {
  const [userContext, setUserContext] = useContext(UserContext);

  return userContext.token ? (
    <DashBoardLayout children={<Component />} />
  ) : (
    <Navigate to={"/login"} />
  );
};

export default PrivateRoute;
