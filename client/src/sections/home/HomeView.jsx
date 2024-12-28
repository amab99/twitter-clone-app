import { useState, useEffect, useContext, useCallback } from "react";
import {
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Badge,
  TextField,
  Button,
  Modal,
  Box,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import ThumbDownAltIcon from "@mui/icons-material/ThumbDownAlt";
import EditIcon from "@mui/icons-material/Edit";
import axios from "axios";
import { UserContext } from "../../hooks/authentication/UserContext.jsx";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  p: 4,
};

/**
 * HomeView component.
 *
 * - Provides a user interface for viewing, searching, creating, updating, and deleting messages.
 * - Includes voting functionality for messages.
 * - Manages interactions with the backend API.
 *
 * @returns {JSX.Element} The home view component.
 */
function HomeView() {
  const [userContext, setUserContext] = useContext(UserContext);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [editMessage, setEditMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState("keyword");

  const genericErrorMessage = "Something went wrong! please try again later.";

  /**
   * Fetches all messages from the API.
   */
  const fetchData = useCallback(async () => {
    try {
      const response = await axios.get(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "messages",
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${userContext.token}`,
          },
        }
      );
      const data = response.data?.messages;
      setMessages(data);
      setIsLoading(false);
    } catch (error) {
      setError(genericErrorMessage);
      setMessages(null);
      setIsLoading(false);
    }
  }, [setMessages, userContext.token]);

  /**
   * Searches for messages based on query and type.
   */
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      const response = await axios.get(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "messages/search",
        {
          params: {
            query: searchQuery,
            type: searchType,
          },
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${userContext.token}`,
          },
        }
      );
      setMessages(response.data.messages || []);
    } catch (error) {
      setError("Search failed");
    }
  };

  /**
   * Creates a new message.
   */
  const handleCreateMessage = async () => {
    try {
      const response = await axios.post(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "messages",
        { content: newMessage },
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${userContext.token}`,
          },
        }
      );

      setMessages((prevMessages) => [...prevMessages, response.data.message]);
      setNewMessage("");
    } catch (error) {
      setError("Unable to create message. Please try again.");
    }
  };

  /**
   * Updates an existing message.
   */
  const handleUpdateMessage = async () => {
    try {
      const response = await axios.put(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "messages",
        { content: editMessage.content, messageId: editMessage._id },
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${userContext.token}`,
          },
        }
      );

      setMessages((prevMessages) =>
        prevMessages.map((message) =>
          message._id === response.data.message._id
            ? response.data.message
            : message
        )
      );
      setEditMessage(null);
    } catch (error) {
      if (error.response) {
        if (error.response.status === 403) {
          setError("You are not authorized to update this message.");
        } else if (error.response.status === 404) {
          setError("Message not found. It may have been deleted.");
        } else {
          setError(error.response.data.message || genericErrorMessage);
        }
      } else {
        setError(genericErrorMessage);
      }
    }
  };

  /**
   * Deletes a message by ID.
   *
   * @param {string} messageId - The ID of the message to delete.
   */
  const handleDeleteMessage = async (messageId) => {
    try {
      const response = await axios.post(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "messages/delete",
        { messageId },
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${userContext.token}`,
          },
        }
      );

      setMessages((prevMessages) =>
        prevMessages.filter((message) => message._id !== messageId)
      );
    } catch (error) {
      if (error.response) {
        if (error.response.status === 403) {
          setError("You are not authorized to delete this message.");
        } else if (error.response.status === 404) {
          setError("Message not found. It may have been deleted.");
        } else {
          setError(error.response.data.message || genericErrorMessage);
        }
      } else {
        setError(genericErrorMessage);
      }
    }
  };

  /**
   * Handles voting on a message.
   *
   * @param {string} messageId - The ID of the message to vote on.
   * @param {string} voteType - The type of vote ("up" or "down").
   */
  const handleVote = async (messageId, voteType) => {
    try {
      const response = await axios.post(
        import.meta.env.VITE_REACT_APP_API_ENDPOINT + "votes",
        { messageId, voteType },
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${userContext.token}`,
          },
        }
      );

      const { upVotes, downVotes } = response.data;

      setMessages((prevMessages) =>
        prevMessages.map((message) =>
          message._id === messageId
            ? { ...message, upVotes, downVotes }
            : message
        )
      );
    } catch (error) {
      setError("Unable to vote. Please try again.");
    }
  };

  // Fetch data on initial render
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (isLoading) {
    return <div>loading</div>;
  }

  if (error) {
    return (
      <div>
        <Typography variant="h6" color="error">
          {error}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            setError("");
            fetchData();
          }}
        >
          Reload Messages
        </Button>
      </div>
    );
  }

  return (
    <Grid container spacing={1}>
      <Grid item xs={12}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel>Search By</InputLabel>
              <Select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
              >
                <MenuItem value="keyword">Keyword</MenuItem>
                <MenuItem value="user">User</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Search"
              variant="outlined"
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ marginTop: "10px" }}
            />
          </Grid>
          <Grid item xs={6}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleSearch}
              style={{ marginTop: "10px" }}
            >
              Search
            </Button>
          </Grid>
          <Grid item xs={6}>
            <Button
              variant="outlined"
              color="secondary"
              fullWidth
              onClick={() => {
                setSearchQuery("");
                fetchData();
              }}
            >
              Reset Search
            </Button>
          </Grid>
        </Grid>
      </Grid>

      <Grid item xs={12}>
        <TextField
          label="New Message"
          variant="outlined"
          fullWidth
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handleCreateMessage}
          style={{ marginTop: "10px" }}
        >
          Create Message
        </Button>
      </Grid>

      {messages.map((message) => (
        <Grid item xs={12} key={message._id}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" color="textSecondary">
                {message.userId?.username || "Unknown User"}
              </Typography>
              <Typography variant="body1">{message.content}</Typography>
            </CardContent>
            <CardActions>
              <IconButton
                color="primary"
                onClick={() => handleVote(message._id, "up")}
              >
                <Badge badgeContent={message.upVotes || 0} color="primary">
                  <ThumbUpAltIcon />
                </Badge>
              </IconButton>
              <IconButton
                color="secondary"
                onClick={() => handleVote(message._id, "down")}
              >
                <Badge badgeContent={message.downVotes || 0} color="secondary">
                  <ThumbDownAltIcon />
                </Badge>
              </IconButton>
              {message.userId?._id === userContext.userId && (
                <>
                  <IconButton
                    color="default"
                    onClick={() =>
                      setEditMessage({
                        _id: message._id,
                        content: message.content,
                      })
                    }
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteMessage(message._id)}
                  >
                    🗑️
                  </IconButton>
                </>
              )}
            </CardActions>
          </Card>
        </Grid>
      ))}

      {editMessage && (
        <Modal
          open={true}
          onClose={() => setEditMessage(null)}
          aria-labelledby="modal-title"
          aria-describedby="modal-description"
        >
          <Box sx={modalStyle}>
            <Typography id="modal-title" variant="h6" component="h2">
              Edit Message
            </Typography>
            <TextField
              fullWidth
              value={editMessage.content}
              onChange={(e) =>
                setEditMessage({ ...editMessage, content: e.target.value })
              }
            />
            <Button
              variant="contained"
              color="primary"
              onClick={handleUpdateMessage}
              style={{ marginTop: "10px" }}
            >
              Save Changes
            </Button>
          </Box>
        </Modal>
      )}
    </Grid>
  );
}

export default HomeView;
