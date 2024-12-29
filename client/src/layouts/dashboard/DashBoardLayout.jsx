import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import DrawerHeader from "./DrawerHeader";
import MyDrawer from "./MyDrawer";

/**
 * Layout component for the dashboard.
 *
 * - Uses Material-UI's `Box` for flexible layout styling.
 * - Includes a persistent drawer (`MyDrawer`) and a header (`DrawerHeader`).
 * - Renders the provided child components in the main content area.
 *
 * @param {Object} props - The component props.
 * @param {React.ReactNode} props.children - The child components to be rendered in the main content area.
 * @returns {JSX.Element} The dashboard layout component.
 */
function DashBoardLayout({ children }) {
  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <MyDrawer />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <DrawerHeader />
        {children}
      </Box>
    </Box>
  );
}

export default DashBoardLayout;
