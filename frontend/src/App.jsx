import React, { useState, useEffect, useCallback } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  AppBar,
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { alpha, useTheme as useMuiTheme } from "@mui/material/styles";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import InboxRoundedIcon from "@mui/icons-material/InboxRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import GraphicEqRoundedIcon from "@mui/icons-material/GraphicEqRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import KeyRoundedIcon from "@mui/icons-material/KeyRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { ThemeContextProvider, useTheme } from "./ThemeContext";
import Home from "./components/Home";
import TranscriptionView from "./components/TranscriptionView";
import EmailView from "./components/EmailView";
import TeamsView from "./components/TeamsView";
import OldMeetingsView from "./components/OldMeetingsView";
import TodoView from "./components/TodoView";
import AIChatAssistant from "./components/AIChatAssistant";
import { authAPI } from "./services/api";

const DRAWER_WIDTH = 264;

const NAV_ITEMS = [
  {
    label: "Overview",
    to: "/",
    icon: <DashboardRoundedIcon fontSize="small" />,
  },
  {
    label: "Meetings",
    to: "/transcription",
    icon: <MicRoundedIcon fontSize="small" />,
  },
  {
    label: "Inbox",
    to: "/email",
    icon: <InboxRoundedIcon fontSize="small" />,
  },
  {
    label: "Tasks",
    to: "/todos",
    icon: <TaskAltRoundedIcon fontSize="small" />,
  },
  {
    label: "Assistant",
    to: "/ai-assistant",
    icon: <AutoAwesomeRoundedIcon fontSize="small" />,
  },
];

const isNavItemActive = (pathname, item) => {
  if (item.to === "/") return pathname === "/";
  if (item.to === "/transcription") {
    return ["/transcription", "/meetings", "/analyze-transcript"].includes(pathname);
  }
  if (item.to === "/email") {
    return ["/email", "/teams"].includes(pathname);
  }
  return pathname === item.to;
};

const getPageLabel = (pathname) => {
  const labels = {
    "/": "Overview",
    "/transcription": "Meetings",
    "/meetings": "Past meetings",
    "/analyze-transcript": "Analyze transcript",
    "/email": "Inbox",
    "/teams": "Inbox",
    "/todos": "Tasks",
    "/ai-assistant": "Assistant",
  };
  return labels[pathname] || "MeetingMind";
};

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));
  const { mode, toggleTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountAnchorEl, setAccountAnchorEl] = useState(null);
  const accountOpen = Boolean(accountAnchorEl);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });
  const [tokenDialogOpen, setTokenDialogOpen] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [tokenLoading, setTokenLoading] = useState(false);

  const checkAuthStatus = useCallback(async () => {
    try {
      setAuthLoading(true);
      const response = await authAPI.getAuthStatus();
      setIsAuthenticated(response.data.authenticated || false);
    } catch (err) {
      setIsAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();

    if (location.pathname === "/auth/success") {
      setSnackbar({
        open: true,
        message: "Successfully connected to Microsoft.",
        severity: "success",
      });
      checkAuthStatus();
      setTimeout(() => navigate("/"), 1800);
    } else if (location.pathname === "/auth/error") {
      const params = new URLSearchParams(location.search);
      const error = params.get("error") || "Authentication failed";
      setSnackbar({ open: true, message: `Connection error: ${error}`, severity: "error" });
      setTimeout(() => navigate("/"), 2600);
    }
  }, [location.pathname, checkAuthStatus, navigate]);

  const handleMicrosoftLogin = async () => {
    try {
      const response = await authAPI.getMicrosoftLoginUrl();
      window.location.href = response.data.auth_url;
    } catch (err) {
      setSnackbar({
        open: true,
        message: "Failed to initiate sign in: " + err.message,
        severity: "error",
      });
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      setIsAuthenticated(false);
      setSnackbar({ open: true, message: "Signed out successfully.", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: "Sign out failed: " + err.message, severity: "error" });
    }
  };

  const handleSetToken = async () => {
    if (!tokenInput.trim()) {
      setSnackbar({ open: true, message: "Please enter an access token.", severity: "error" });
      return;
    }

    setTokenLoading(true);
    try {
      await authAPI.setToken(tokenInput.trim());
      setTokenDialogOpen(false);
      setTokenInput("");
      await checkAuthStatus();
      setSnackbar({ open: true, message: "Access token saved.", severity: "success" });
    } catch (err) {
      setSnackbar({
        open: true,
        message: "Failed to set token: " + (err.response?.data?.detail || err.message),
        severity: "error",
      });
    } finally {
      setTokenLoading(false);
    }
  };

  const handleCloseSnackbar = () => setSnackbar((current) => ({ ...current, open: false }));

  const handleAccountOpen = (event) => setAccountAnchorEl(event.currentTarget);
  const handleAccountClose = () => setAccountAnchorEl(null);

  const handleNavClick = () => {
    if (isMobile) setMobileOpen(false);
  };

  const handlePopOutWindow = (event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const popup = window.open(
      window.location.href,
      "MeetingMind",
      "width=1200,height=800,menubar=no,toolbar=no,location=no,status=no,scrollbars=yes,resizable=yes",
    );

    handleAccountClose();

    if (popup && !popup.closed) {
      try {
        popup.focus();
      } catch (focusError) {
        // Browsers can block focus; the window still opens.
      }
      setSnackbar({ open: true, message: "Opened in a new window.", severity: "success" });
    } else {
      setSnackbar({
        open: true,
        message: "Popup blocked. Allow popups for this site to open a separate window.",
        severity: "warning",
      });
    }
  };

  const sidebar = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", color: "#E6F4F1" }}>
      <Box sx={{ px: 2.75, pt: 3.25, pb: 2.5 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: "13px",
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(135deg, #5EEAD4 0%, #14B8A6 45%, #0F766E 100%)",
              boxShadow: "0 10px 28px -12px rgba(45, 212, 191, 0.75)",
            }}
          >
            <GraphicEqRoundedIcon sx={{ color: "#04211D", fontSize: 23 }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: "Manrope, Inter, sans-serif",
                fontWeight: 800,
                fontSize: "1.08rem",
                letterSpacing: "-0.035em",
                color: "#F0FDFA",
                lineHeight: 1.15,
              }}
            >
              MeetingMind
            </Typography>
            <Typography
              sx={{
                fontSize: "0.58rem",
                letterSpacing: "0.17em",
                textTransform: "uppercase",
                color: "rgba(209, 250, 245, 0.46)",
                fontWeight: 700,
                mt: 0.35,
              }}
            >
              Meeting intelligence
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.06)", mx: 2.25 }} />

      <Box sx={{ px: 2.25, pt: 2.75, pb: 1 }}>
        <Typography
          sx={{
            px: 1.25,
            fontSize: "0.6rem",
            letterSpacing: "0.17em",
            textTransform: "uppercase",
            color: "rgba(209, 250, 245, 0.34)",
            fontWeight: 700,
          }}
        >
          Workspace
        </Typography>
      </Box>

      <List sx={{ px: 1.25, py: 0.5 }}>
        {NAV_ITEMS.map((item) => {
          const active = isNavItemActive(location.pathname, item);
          return (
            <ListItemButton
              key={item.to}
              component={Link}
              to={item.to}
              onClick={handleNavClick}
              sx={{
                position: "relative",
                borderRadius: "12px",
                mb: 0.5,
                px: 1.25,
                py: 0.95,
                color: active ? "#5EEAD4" : "rgba(230, 244, 241, 0.66)",
                backgroundColor: active ? "rgba(45, 212, 191, 0.12)" : "transparent",
                transition: "background-color 160ms ease, color 160ms ease",
                "&:hover": {
                  backgroundColor: "rgba(255,255,255,0.06)",
                  color: "#F0FDFA",
                },
                "&:before": active
                  ? {
                      content: '""',
                      position: "absolute",
                      left: 0,
                      top: "24%",
                      bottom: "24%",
                      width: 3,
                      borderRadius: 999,
                      backgroundColor: "#2DD4BF",
                      boxShadow: "0 0 12px rgba(45, 212, 191, 0.8)",
                    }
                  : {},
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: "0.87rem",
                  fontWeight: active ? 700 : 550,
                  letterSpacing: "-0.01em",
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Box
        sx={{
          mx: 1.75,
          mb: 1.5,
          p: 1.75,
          borderRadius: "16px",
          border: "1px solid rgba(255,255,255,0.08)",
          backgroundColor: "rgba(255,255,255,0.035)",
          backgroundImage: "linear-gradient(135deg, rgba(45,212,191,0.06), transparent 70%)",
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.9 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: isAuthenticated ? "#4ADE80" : "#FBBF24",
              boxShadow: isAuthenticated
                ? "0 0 10px rgba(74, 222, 128, 0.8)"
                : "0 0 10px rgba(251, 191, 36, 0.65)",
            }}
          />
          <Typography sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#F0FDFA" }}>
            Microsoft 365
          </Typography>
        </Stack>
        <Typography
          sx={{ fontSize: "0.69rem", lineHeight: 1.55, color: "rgba(209, 250, 245, 0.5)", mb: 1.5 }}
        >
          {isAuthenticated
            ? "Email and Teams are connected."
            : "Connect your account to unlock inbox intelligence."}
        </Typography>
        {isAuthenticated ? (
          <Button
            fullWidth
            size="small"
            variant="outlined"
            startIcon={<LogoutRoundedIcon />}
            onClick={handleLogout}
            sx={{
              color: "#D1FAF5",
              borderColor: "rgba(209, 250, 245, 0.2)",
              fontSize: "0.72rem",
              "&:hover": {
                borderColor: "rgba(209, 250, 245, 0.5)",
                backgroundColor: "rgba(255,255,255,0.06)",
              },
            }}
          >
            Sign out
          </Button>
        ) : (
          <Button
            fullWidth
            size="small"
            variant="contained"
            startIcon={<LoginRoundedIcon />}
            onClick={() => setTokenDialogOpen(true)}
            sx={{
              backgroundColor: "#5EEAD4",
              color: "#04211D",
              fontSize: "0.72rem",
              "&:hover": { backgroundColor: "#2DD4BF" },
            }}
          >
            Connect account
          </Button>
        )}
      </Box>

      <Stack direction="row" spacing={0.5} sx={{ px: 2, pb: 2.25, alignItems: "center" }}>
        <Tooltip title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          <IconButton
            size="small"
            onClick={toggleTheme}
            sx={{
              color: "rgba(209, 250, 245, 0.58)",
              "&:hover": { color: "#F0FDFA", backgroundColor: "rgba(255,255,255,0.06)" },
            }}
          >
            {mode === "dark" ? (
              <LightModeRoundedIcon fontSize="small" />
            ) : (
              <DarkModeRoundedIcon fontSize="small" />
            )}
          </IconButton>
        </Tooltip>
        <Tooltip title="Open in a new window">
          <IconButton
            size="small"
            onClick={handlePopOutWindow}
            sx={{
              color: "rgba(209, 250, 245, 0.58)",
              "&:hover": { color: "#F0FDFA", backgroundColor: "rgba(255,255,255,0.06)" },
            }}
          >
            <OpenInNewRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Box sx={{ flexGrow: 1 }} />
        <Typography
          sx={{ fontSize: "0.58rem", color: "rgba(209, 250, 245, 0.26)", fontWeight: 700 }}
        >
          v1.0
        </Typography>
      </Stack>
    </Box>
  );

  return (
    <>
      <CssBaseline />
      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <Drawer
          variant={isMobile ? "temporary" : "permanent"}
          open={isMobile ? mobileOpen : true}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            width: isMobile ? 0 : DRAWER_WIDTH,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              border: "none",
              backgroundColor: "#07110F",
              backgroundImage:
                "radial-gradient(620px 260px at 8% 0%, rgba(45, 212, 191, 0.16), transparent 70%), linear-gradient(180deg, #081412 0%, #07110F 100%)",
            },
          }}
        >
          {sidebar}
        </Drawer>

        <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <AppBar
            position="sticky"
            elevation={0}
            sx={{
              backgroundColor: alpha(muiTheme.palette.background.default, 0.82),
              backdropFilter: "blur(18px)",
              borderBottom: "1px solid",
              borderColor: "divider",
              color: "text.primary",
            }}
          >
            <Toolbar sx={{ minHeight: { xs: 64, md: 72 }, px: { xs: 2, md: 4 }, gap: 1.5 }}>
              {isMobile && (
                <IconButton
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation"
                  sx={{ ml: -0.5 }}
                >
                  <MenuRoundedIcon />
                </IconButton>
              )}

              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="overline"
                  sx={{
                    display: { xs: "none", md: "block" },
                    color: "text.secondary",
                    fontSize: "0.58rem",
                    letterSpacing: "0.16em",
                    lineHeight: 1.4,
                  }}
                >
                  Workspace
                </Typography>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 750,
                    fontSize: { xs: "1rem", md: "1.05rem" },
                    lineHeight: 1.2,
                    letterSpacing: "-0.02em",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {getPageLabel(location.pathname)}
                </Typography>
              </Box>

              <Box sx={{ flexGrow: 1 }} />

              <Button
                component={Link}
                to="/transcription"
                variant="contained"
                startIcon={<AddRoundedIcon />}
                sx={{
                  display: { xs: "none", sm: "inline-flex" },
                  px: { sm: 1.75, md: 2.25 },
                  fontSize: "0.82rem",
                  minHeight: 38,
                }}
              >
                New meeting
              </Button>

              <Tooltip title="Account and settings">
                <IconButton
                  onClick={handleAccountOpen}
                  aria-label="Account and settings"
                  sx={{
                    p: 0.5,
                    border: "1px solid",
                    borderColor: "divider",
                    backgroundColor: "background.paper",
                    "&:hover": { backgroundColor: "background.paper", borderColor: "primary.main" },
                  }}
                >
                  <Avatar
                    sx={{
                      width: 33,
                      height: 33,
                      backgroundColor: "primary.main",
                      color: "primary.contrastText",
                    }}
                  >
                    <PersonRoundedIcon sx={{ fontSize: 19 }} />
                  </Avatar>
                </IconButton>
              </Tooltip>
            </Toolbar>
          </AppBar>

          <Box
            component="main"
            sx={{
              flexGrow: 1,
              width: "100%",
              maxWidth: 1560,
              mx: "auto",
              px: { xs: 2, sm: 3, md: 4 },
              py: { xs: 3, md: 4 },
            }}
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/transcription" element={<TranscriptionView />} />
              <Route path="/analyze-transcript" element={<TranscriptionView />} />
              <Route path="/meetings" element={<OldMeetingsView />} />
              <Route path="/email" element={<EmailView />} />
              <Route path="/teams" element={<TeamsView />} />
              <Route path="/todos" element={<TodoView />} />
              <Route path="/ai-assistant" element={<AIChatAssistant />} />
              <Route path="/communications" element={<Navigate to="/email" replace />} />
              <Route path="/jira-tasks" element={<Navigate to="/todos" replace />} />
              <Route path="/trends" element={<Navigate to="/" replace />} />
              <Route
                path="/auth/success"
                element={
                  <Box sx={{ textAlign: "center", py: 8 }}>
                    <Typography variant="h5">Connection successful</Typography>
                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                      Redirecting to your workspace…
                    </Typography>
                  </Box>
                }
              />
              <Route
                path="/auth/error"
                element={
                  <Box sx={{ textAlign: "center", py: 8 }}>
                    <Typography variant="h5">Connection failed</Typography>
                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                      Redirecting back to your workspace…
                    </Typography>
                  </Box>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Box>
        </Box>
      </Box>

      <Menu
        anchorEl={accountAnchorEl}
        open={accountOpen}
        onClose={handleAccountClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { mt: 1.25, minWidth: 280 } }}
      >
        <Box sx={{ px: 2.25, py: 1.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 750 }}>
            Your workspace
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {isAuthenticated ? "Microsoft 365 connected" : "Not connected to Microsoft 365"}
          </Typography>
        </Box>
        <Divider sx={{ mb: 0.5 }} />
        <MenuItem
          onClick={() => {
            handleAccountClose();
            setTokenDialogOpen(true);
          }}
        >
          <ListItemIcon>
            <KeyRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Use Graph token" secondary="Connect with an access token" />
        </MenuItem>
        {!isAuthenticated && (
          <MenuItem
            onClick={() => {
              handleAccountClose();
              handleMicrosoftLogin();
            }}
          >
            <ListItemIcon>
              <LoginRoundedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Sign in with Microsoft" />
          </MenuItem>
        )}
        {isAuthenticated && (
          <MenuItem
            onClick={() => {
              handleAccountClose();
              handleLogout();
            }}
          >
            <ListItemIcon>
              <LogoutRoundedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Sign out" />
          </MenuItem>
        )}
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          onClick={(event) => {
            event.stopPropagation();
            toggleTheme();
          }}
        >
          <ListItemIcon>
            {mode === "dark" ? (
              <LightModeRoundedIcon fontSize="small" />
            ) : (
              <DarkModeRoundedIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText primary={mode === "dark" ? "Light mode" : "Dark mode"} />
          <Switch
            checked={mode === "dark"}
            onChange={(event) => {
              event.stopPropagation();
              toggleTheme();
            }}
            onClick={(event) => event.stopPropagation()}
            size="small"
            sx={{ ml: 1.5 }}
          />
        </MenuItem>
        <MenuItem onClick={handlePopOutWindow}>
          <ListItemIcon>
            <OpenInNewRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Open in new window"
            secondary="Keep MeetingMind in a separate window"
          />
        </MenuItem>
      </Menu>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5200}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Dialog
        open={tokenDialogOpen}
        onClose={() => {
          setTokenDialogOpen(false);
          setTokenInput("");
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1.5 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: "12px",
                backgroundColor: "primary.main",
                color: "primary.contrastText",
                display: "grid",
                placeItems: "center",
              }}
            >
              <KeyRoundedIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 750 }}>
                Connect Microsoft 365
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Use a Graph Explorer token to authorize Outlook and Teams.
              </Typography>
            </Box>
          </Stack>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>
              How to get your token
            </Typography>
            <Typography variant="body2" component="div" sx={{ lineHeight: 1.7 }}>
              1. Open{" "}
              <a
                href="https://developer.microsoft.com/en-us/graph/graph-explorer"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "inherit", textDecoration: "underline" }}
              >
                Graph Explorer
              </a>
              <br />
              2. Sign in with your Microsoft account
              <br />
              3. Open the Access token tab or the request headers
              <br />
              4. Copy the token and paste it below
            </Typography>
            <Typography variant="caption" sx={{ mt: 1, display: "block", color: "text.secondary" }}>
              Tokens expire after roughly one hour. You can paste a fresh token at any time.
            </Typography>
          </Alert>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Access token"
            value={tokenInput}
            onChange={(event) => setTokenInput(event.target.value)}
            placeholder="Paste your access token here (starts with eyJ…)"
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                fontFamily: "monospace",
                fontSize: "0.85rem",
              },
            }}
          />
          <Button
            variant="text"
            startIcon={<LoginRoundedIcon />}
            onClick={handleMicrosoftLogin}
            sx={{ mt: 1.25, px: 0.5 }}
          >
            Or sign in with Microsoft
          </Button>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1.5 }}>
          <Button
            onClick={() => {
              setTokenDialogOpen(false);
              setTokenInput("");
            }}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSetToken}
            variant="contained"
            disabled={tokenLoading || !tokenInput.trim()}
            startIcon={tokenLoading ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {tokenLoading ? "Saving…" : "Save token"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function App() {
  return (
    <ThemeContextProvider>
      <Router>
        <AppContent />
      </Router>
    </ThemeContextProvider>
  );
}

export default App;
