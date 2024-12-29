import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { UserProvider } from "./hooks/authentication/UserContext";

/**
 * Entry point for the React application.
 *
 * - Wraps the application in the `UserProvider` context to provide authentication state and methods.
 * - Uses `React.StrictMode` for highlighting potential issues in development.
 */
ReactDOM.createRoot(document.getElementById("root")).render(
  <UserProvider>
    <React.StrictMode>
      <App />
    </React.StrictMode>
  </UserProvider>
);