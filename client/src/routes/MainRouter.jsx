import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Home from "../pages/Home.jsx";
import PrivateRoute from "../pages/PrivateRoute.jsx";
import { UserContext } from "../hooks/authentication/UserContext.jsx";
import { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";

/**
 * MainRouter component.
 *
 * - Manages application routing using `react-router-dom`.
 * - Verifies user authentication status by refreshing the token and synchronizes logout events across tabs.
 * - Displays loading state while verifying user authentication.
 *
 * @returns {JSX.Element} The main router component.
 */
function MainRouter() {
  const [userContext, setUserContext] = useContext(UserContext);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Verifies user authentication by refreshing the token.
   *
   * - Sends a request to the `refreshToken` endpoint.
   * - Updates the `UserContext` with a new token and user ID if successful.
   * - Handles token renewal every 60 minutes.
   */
  const verifyUser = useCallback(async () => {
    try {
      const response = await axios.post(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "users/refreshToken",
        null,
        { withCredentials: true }
      );
      const data = response.data;
      setUserContext((oldValues) => {
        return { ...oldValues, token: data.token, userId: data.userId };
      });
      setIsLoading(false);
    } catch (error) {
      setUserContext((oldValues) => {
        return { ...oldValues, token: null, userId: null };
      });
      setIsLoading(false);
    }

    // call refreshToken every 60 minutes to renew the authentication token.
    setTimeout(verifyUser, 60 * 60 * 1000);
  }, [setUserContext]);

  // Verify user authentication on initial render
  useEffect(() => {
    verifyUser();
  }, [verifyUser]);

  /**
   * Synchronizes logout events across tabs using localStorage.
   *
   * - Reloads the page if the "logout" event is detected.
   *
   * @param {StorageEvent} event - The storage event triggered by localStorage changes.
   */
  const syncLogout = useCallback((event) => {
    if (event.key === "logout") {
      window.location.reload();
    }
  }, []);

  // Add an event listener for logout synchronization
  useEffect(() => {
    window.addEventListener("storage", syncLogout);
    return () => {
      window.removeEventListener("storage", syncLogout);
    };
  }, [syncLogout]);

  // Display loading state while verifying authentication
  if (isLoading) {
    return <div>loading</div>;
  } else {
    return (
      <Routes>
        <Route path="/login" exact element={<Login />} />
        <Route path="/register" exact element={<Register />} />
        <Route path="/" exact element={<PrivateRoute component={Home} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    );
  }
}

export default MainRouter;
