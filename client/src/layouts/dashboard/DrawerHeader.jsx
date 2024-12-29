import { styled } from "@mui/material/styles";

/**
 * A styled `div` component that serves as a header for the drawer.
 *
 * - Aligns content to the right using `justifyContent: "flex-end"`.
 * - Applies padding using Material-UI's theme spacing utility.
 * - Ensures content is positioned below the app bar by including `theme.mixins.toolbar`.
 *
 * @returns {JSX.Element} A styled `div` component for the drawer header.
 */
const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
}));

export default DrawerHeader;
