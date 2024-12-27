import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import TextField from "@mui/material/TextField";
import Link from "@mui/material/Link";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { Alert } from "@mui/material";
import { useState, useContext } from "react";
import axios from "axios";
import { Navigate, useNavigate } from "react-router-dom";
import { UserContext } from "../../hooks/authentication/UserContext";

/**
 * LoginView component.
 *
 * - Provides a user interface for login, including username and password fields.
 * - Manages form state and handles authentication via an API call.
 * - Displays error messages for invalid inputs or authentication failures.
 * - Redirects to the home page upon successful login.
 *
 * @returns {JSX.Element} The login view component.
 */
function LoginView() {
  const [userDetails, setUserDetails] = useState({
    username: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [userContext, setUserContext] = useContext(UserContext);

  const navigateTo = useNavigate();

  /**
   * Handles input changes in the form fields.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e - The input change event.
   */
  const handleChange = (e) => {
    let value = e.target.value;
    let name = e.target.name;
    setUserDetails({ ...userDetails, [name]: value });
  };

  /**
   * Handles form submission for user login.
   *
   * - Sends a POST request to the login API endpoint.
   * - Updates the user context with the authentication token on success.
   * - Displays error messages for invalid credentials or other issues.
   *
   * @param {React.FormEvent<HTMLFormElement>} e - The form submission event.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    const genericErrorMessage = "Something went wrong! please try again later.";
    try {
      const response = await axios.post(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "users/login",
        { username: userDetails.username, password: userDetails.password },
        { withCredentials: true }
      );
      setIsSubmitting(false);
      const data = response.data;
      setUserContext((oldValues) => {
        return { ...oldValues, token: data.token, userId: data.userId };
      });
      navigateTo("/");
    } catch (error) {
      if (error?.response.status === 400) {
        setError("please fill all the fields correctly!");
      } else if (error?.response.status === 401) {
        setError("Invalid credentials!");
      } else {
        setError(error?.response?.data || genericErrorMessage);
      }
      setIsSubmitting(false);
    }
  };

  // Redirect to the home page if the user is already authenticated
  if (userContext.token) {
    return <Navigate to={"/"} />;
  }

  return (
    <Container component="main" maxWidth="xs">
      {error && (
        <Alert
          severity="error"
          onClose={() => {
            setError("");
          }}
        >
          {error}
        </Alert>
      )}
      <CssBaseline />
      <Box
        sx={{
          marginTop: 8,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: "secondary.main" }}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Sign in
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="username"
            label="username"
            name="username"
            autoComplete="username"
            autoFocus
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            onChange={handleChange}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={isSubmitting}
            sx={{ mt: 3, mb: 2 }}
          >
            Sign In
          </Button>
          <Grid container>
            <Grid item>
              <Link href="/register" variant="body2">
                {"Don't have an account? Sign Up"}
              </Link>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Container>
  );
}

export default LoginView;
