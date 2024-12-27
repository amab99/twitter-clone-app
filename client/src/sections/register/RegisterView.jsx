import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { Alert } from "@mui/material";
import { useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../../hooks/authentication/UserContext";
import { Navigate, useNavigate } from "react-router-dom";

/**
 * RegisterView component.
 *
 * - Provides a user interface for user registration, including fields for username, email, and password.
 * - Manages form state and handles user registration via an API call.
 * - Displays error messages for invalid inputs or server-side errors.
 * - Redirects to the home page upon successful registration.
 *
 * @returns {JSX.Element} The registration view component.
 */
function RegisterView() {
  const [userDetails, setUserDetails] = useState({
    username: "",
    email: "",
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
   * Handles form submission for user registration.
   *
   * - Sends a POST request to the signup API endpoint.
   * - Updates the user context with the authentication token on success.
   * - Displays error messages for validation or server-side issues.
   *
   * @param {React.FormEvent<HTMLFormElement>} e - The form submission event.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const genericErrorMessage = "Something went wrong! Please try again later.";

    try {
      const response = await axios.post(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "users/signup",
        {
          username: userDetails.username,
          email: userDetails.email,
          password: userDetails.password,
        },
        { withCredentials: true }
      );
      setIsSubmitting(false);
      const data = response.data;
      setUserContext((oldValues) => {
        return { ...oldValues, token: data.token, userId: data.userId };
      });
      navigateTo("/");
    } catch (error) {
      if (error.response) {
        setError(error.response.data.message || genericErrorMessage);
      } else {
        setError(genericErrorMessage);
      }
      setIsSubmitting(false);
    }
  };

  // Redirect to the home page if the user is already authenticated
  if (userContext.token) {
    return <Navigate to="/" />;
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
          Sign up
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
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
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
            sx={{ mt: 3, mb: 2 }}
          >
            Sign up
          </Button>
          <Link href="/login" variant="body2">
            {"Have an account? Login"}
          </Link>
        </Box>
      </Box>
    </Container>
  );
}

export default RegisterView;
