import { BrowserRouter as Router } from "react-router-dom";
import MainRouter from "./routes/MainRouter.jsx";

/**
 * Root component of the application.
 *
 * - Wraps the app in `BrowserRouter` (aliased as `Router`) to enable routing.
 * - Renders the `MainRouter` component, which defines the application's routes.
 *
 * @returns {JSX.Element} The application component.
 */
function App() {
  return (
    <Router>
      <MainRouter />
    </Router>
  );
}
export default App;
