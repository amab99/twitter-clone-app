import React, { useState } from "react";

/**
 * Context for managing user state across the application.
 *
 * @typedef {Object} UserContext
 * @property {Object} state - The current user state.
 * @property {Function} setState - Function to update the user state.
 */
const UserContext = React.createContext([{}, () => {}]);

/**
 * Initial state for the user context.
 */
let initialState = {};

/**
 * Provider component for the `UserContext`.
 *
 * - Provides state and a state updater function to components in the context tree.
 * - Wraps the application's components that need access to user-related data.
 *
 * @param {Object} props - React props passed to the provider.
 * @param {React.ReactNode} props.children - Child components wrapped by the provider.
 * @returns {JSX.Element} The `UserProvider` component.
 */
const UserProvider = (props) => {
  const [state, setState] = useState(initialState);
  return (
    <UserContext.Provider value={[state, setState]}>
      {props.children}
    </UserContext.Provider>
  );
};

export { UserContext, UserProvider };
