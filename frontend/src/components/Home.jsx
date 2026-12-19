import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import InboxRoundedIcon from "@mui/icons-material/InboxRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { transcriptionAPI, emailAPI, teamsAPI, todoAPI } from "../services/api";
import MeetingDetailsDialog from "./MeetingDetailsDialog";

const priorityStyles = {
  critical: { backgroundColor: "rgba(180, 35, 24, 0.1)", color: "error.main" },
  high: { backgroundColor: "rgba(180, 83, 9, 0.12)", color: "warning.main" },
  medium: { backgroundColor: "rgba(3, 105, 161, 0.1)", color: "info.main" },
  low: { backgroundColor: "rgba(15, 118, 110, 0.1)", color: "primary.main" },
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  try {
    let date;
    if (typeof value === "string") {
      if (value.endsWith("Z") || value.includes("+")) {
        date = new Date(value);
      } else if (value.includes("T")) {
        date = new Date(value + "Z");
      } else {
        date = new Date(value);
      }
    } else {
      date = new Date(value);
    }

    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (error) {
    return value;
  }
};

const formatRelative = (value) => {
  if (!value) return "Recently added";
  try {
    const date = new Date(value);
    const diffMinutes = Math.round((Date.now() - date.getTime()) / 60000);
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.round(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.round(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch (error) {
    return "Recently added";
  }
};

const getInitials = (value = "") => {
  const parts = String(value)
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) return "?";
  return parts.map((part) => part[0]?.toUpperCase()).join("");
};

const isUrgentEmail = (email) =>
  Boolean(
    email?.is_urgent ||
      email?.urgent ||
      email?.priority === "high" ||
      email?.priority === "critical" ||
      Number(email?.priority_score) >= 70,
  );

const SectionHeader = ({ icon, title, subtitle, actionLabel, onAction }) => (
  <Stack direction="row" alignItems="flex-start" spacing={1.5}>
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: "11px",
        display: "grid",
        placeItems: "center",
        backgroundColor: "action.hover",
        color: "primary.main",
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
      <Typography variant="h6" sx={{ fontSize: "1rem", lineHeight: 1.25 }}>
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {subtitle}
      </Typography>
    </Box>
    {actionLabel && (
      <Button
        size="small"
        onClick={onAction}
        endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 15 }} />}
        sx={{ minHeight: 30, px: 1, fontSize: "0.74rem", flexShrink: 0 }}
      >
        {actionLabel}
      </Button>
    )}
  </Stack>
);

const EmptyState = ({ icon, title, description, actionLabel, onAction }) => (
  <Box sx={{ textAlign: "center", py: 4.5, px: 2 }}>
    <Box
      sx={{
        width: 54,
        height: 54,
        borderRadius: "16px",
        display: "grid",
        placeItems: "center",
        backgroundColor: "action.hover",
        color: "text.secondary",
        mx: "auto",
        mb: 1.5,
      }}
    >
      {icon}
    </Box>
    <Typography variant="subtitle2" sx={{ fontWeight: 750 }}>
      {title}
    </Typography>
    <Typography
      variant="body2"
      color="text.secondary"
      sx={{ mt: 0.5, mb: 2, maxWidth: 320, mx: "auto" }}
    >
      {description}
    </Typography>
    {actionLabel && (
      <Button size="small" variant="outlined" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </Box>
);

const MeetingRow = ({ meeting, onClick }) => (
  <Box
    role="button"
    tabIndex={0}
    onClick={() => onClick(meeting)}
    onKeyDown={(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onClick(meeting);
      }
    }}
    sx={{
      display: "flex",
      alignItems: "center",
      gap: 1.5,
      p: 1.25,
      borderRadius: "12px",
      border: "1px solid transparent",
      cursor: "pointer",
      transition: "background-color 160ms ease, border-color 160ms ease",
      "&:hover": { backgroundColor: "action.hover", borderColor: "divider" },
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: "12px",
        display: "grid",
        placeItems: "center",
        backgroundColor: "primary.main",
        color: "primary.contrastText",
        flexShrink: 0,
      }}
    >
      <MicRoundedIcon sx={{ fontSize: 19 }} />
    </Box>
    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
      <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
        {meeting.title || "Untitled meeting"}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {formatDate(meeting.started_at)}
      </Typography>
    </Box>
    {meeting.mom && (
      <Chip
        label="Summary ready"
        size="small"
        sx={{
          backgroundColor: "rgba(15, 118, 110, 0.09)",
          color: "primary.main",
          display: { xs: "none", sm: "inline-flex" },
        }}
      />
    )}
    <ArrowForwardRoundedIcon sx={{ color: "text.disabled", fontSize: 18 }} />
  </Box>
);

const EmailRow = ({ email, onClick }) => {
  const sender = email.sender || email.sender_email || email.from || "Unknown sender";
  const subject = email.subject || email.body_preview || "No subject";
  const preview = email.body_preview || email.summary || email.preview || "";
  const urgent = isUrgentEmail(email);

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      sx={{
        display: "flex",
        gap: 1.35,
        alignItems: "flex-start",
        p: 1.25,
        borderRadius: "12px",
        cursor: "pointer",
        transition: "background-color 160ms ease",
        "&:hover": { backgroundColor: "action.hover" },
      }}
    >
      <Avatar
        sx={{
          width: 34,
          height: 34,
          fontSize: "0.75rem",
          fontWeight: 800,
          backgroundColor: "secondary.light",
          color: "secondary.dark",
          flexShrink: 0,
        }}
      >
        {getInitials(sender)}
      </Avatar>
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
          <Typography variant="body2" noWrap sx={{ fontWeight: 700, minWidth: 0 }}>
            {subject}
          </Typography>
          {urgent && (
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                backgroundColor: "error.main",
                flexShrink: 0,
              }}
            />
          )}
        </Stack>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
          {sender}
        </Typography>
        {preview && (
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ display: "block", mt: 0.15, opacity: 0.9 }}
          >
            {preview}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

const TaskRow = ({ task, onClick }) => {
  const priority = priorityStyles[task.priority] || priorityStyles.medium;

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        p: 1.25,
        borderRadius: "12px",
        cursor: "pointer",
        transition: "background-color 160ms ease",
        "&:hover": { backgroundColor: "action.hover" },
      }}
    >
      <RadioButtonUncheckedRoundedIcon
        sx={{ color: "text.disabled", fontSize: 20, flexShrink: 0 }}
      />
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
          {task.title}
        </Typography>
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.15 }}>
          <AccessTimeRoundedIcon sx={{ fontSize: 12, color: "text.disabled" }} />
          <Typography variant="caption" color="text.secondary">
            {formatRelative(task.created_at)}
          </Typography>
        </Stack>
      </Box>
      <Chip
        label={task.priority || "medium"}
        size="small"
        sx={{ ...priority, textTransform: "capitalize", fontSize: "0.68rem", height: 22 }}
      />
    </Box>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const [emails, setEmails] = useState(null);
  const [teams, setTeams] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [todos, setTodos] = useState([]);
  const [loadingEmails, setLoadingEmails] = useState(true);
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [loadingMeetings, setLoadingMeetings] = useState(true);
  const [loadingTodos, setLoadingTodos] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [meetingDialogOpen, setMeetingDialogOpen] = useState(false);
  const [meetingLoading, setMeetingLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadEmails = async () => {
      setLoadingEmails(true);
      try {
        const response = await emailAPI.getInbox(8, false, false, false);
        if (active) setEmails(response.data);
      } catch (error) {
        if (active) setEmails(null);
      } finally {
        if (active) setLoadingEmails(false);
      }
    };

    const loadTeams = async () => {
      setLoadingTeams(true);
      try {
        const response = await teamsAPI.getMessages(8, "chats", null, null, false, false, false);
        if (active) setTeams(response.data);
      } catch (error) {
        if (active) setTeams(null);
      } finally {
        if (active) setLoadingTeams(false);
      }
    };

    const loadMeetings = async () => {
      setLoadingMeetings(true);
      try {
        const response = await transcriptionAPI.listMeetings();
        if (active) setMeetings(response.data?.meetings || []);
      } catch (error) {
        if (active) {
          setMeetings([]);
          setLoadError(
            "Some workspace data could not be loaded. The backend may still be starting up.",
          );
        }
      } finally {
        if (active) setLoadingMeetings(false);
      }
    };

    const loadTodos = async () => {
      setLoadingTodos(true);
      try {
        const response = await todoAPI.listTodos();
        if (active) setTodos(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        if (active) setTodos([]);
      } finally {
        if (active) setLoadingTodos(false);
      }
    };

    loadEmails();
    loadTeams();
    loadMeetings();
    loadTodos();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const openTasks = useMemo(() => todos.filter((task) => !task.is_completed), [todos]);
  const recentMeetings = useMemo(() => meetings.slice(0, 4), [meetings]);
  const recentEmails = useMemo(() => (emails?.emails || []).slice(0, 3), [emails]);
  const recentMessages = useMemo(() => (teams?.messages || []).slice(0, 3), [teams]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const stats = [
    {
      label: "Unread email",
      value: emails?.unread ?? 0,
      helper: "Across your Outlook inbox",
      icon: <EmailRoundedIcon sx={{ fontSize: 20 }} />,
      tone: "#0F766E",
      background: "rgba(15, 118, 110, 0.1)",
      to: "/email",
      loading: loadingEmails,
    },
    {
      label: "Teams messages",
      value: teams?.total_messages ?? 0,
      helper: "Recent chats and mentions",
      icon: <GroupsRoundedIcon sx={{ fontSize: 20 }} />,
      tone: "#B45309",
      background: "rgba(180, 83, 9, 0.1)",
      to: "/teams",
      loading: loadingTeams,
    },
    {
      label: "Open tasks",
      value: openTasks.length,
      helper: "Items that need attention",
      icon: <TaskAltRoundedIcon sx={{ fontSize: 20 }} />,
      tone: "#0369A1",
      background: "rgba(3, 105, 161, 0.1)",
      to: "/todos",
      loading: loadingTodos,
    },
    {
      label: "Meetings",
      value: meetings.length,
      helper: "Captured in your workspace",
      icon: <MicRoundedIcon sx={{ fontSize: 20 }} />,
      tone: "#7C3AED",
      background: "rgba(124, 58, 237, 0.1)",
      to: "/meetings",
      loading: loadingMeetings,
    },
  ];

  const handleMeetingClick = async (meeting) => {
    setSelectedMeeting(meeting);
    setMeetingDialogOpen(true);
    setMeetingLoading(true);
    try {
      const response = await transcriptionAPI.getSessionDetails(meeting.id);
      setSelectedMeeting(response.data);
    } catch (error) {
      // Keep the summary data we already have when detailed insights are unavailable.
    } finally {
      setMeetingLoading(false);
    }
  };

  const heroQuickStats = [
    { label: "Unread email", value: emails?.unread ?? 0, loading: loadingEmails },
    { label: "Open tasks", value: openTasks.length, loading: loadingTodos },
    { label: "Recent meetings", value: meetings.length, loading: loadingMeetings },
  ];

  return (
    <Box>
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "28px",
          p: { xs: 3, sm: 4, md: 4.5 },
          mb: 4,
          color: "#F0FDFA",
          background: "linear-gradient(135deg, #0B2A25 0%, #115E59 52%, #0F766E 100%)",
          boxShadow: "0 40px 90px -52px rgba(15, 118, 110, 0.85)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: 340,
            height: 340,
            borderRadius: "50%",
            border: "1px solid rgba(94, 234, 212, 0.16)",
            top: -150,
            right: -70,
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: 230,
            height: 230,
            borderRadius: "50%",
            border: "1px solid rgba(94, 234, 212, 0.12)",
            bottom: -120,
            right: 130,
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 82% 18%, rgba(94, 234, 212, 0.18), transparent 36%)",
            pointerEvents: "none",
          }}
        />

        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={{ xs: 3, md: 5 }}
          alignItems={{ xs: "flex-start", md: "stretch" }}
          justifyContent="space-between"
          sx={{ position: "relative" }}
        >
          <Box sx={{ maxWidth: 640 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <BoltRoundedIcon sx={{ fontSize: 15, color: "#5EEAD4" }} />
              <Typography variant="overline" sx={{ color: "#99F6E4", fontSize: "0.62rem" }}>
                {dateLabel}
              </Typography>
            </Stack>
            <Typography
              variant="h3"
              sx={{
                color: "#F0FDFA",
                mt: 1,
                mb: 1.5,
                fontSize: { xs: "2.05rem", sm: "2.5rem", md: "2.95rem" },
                letterSpacing: "-0.045em",
              }}
            >
              {greeting}.
            </Typography>
            <Typography
              sx={{
                color: "rgba(209, 250, 245, 0.76)",
                fontSize: { xs: "0.95rem", md: "1.02rem" },
                lineHeight: 1.7,
                maxWidth: 560,
              }}
            >
              Your meetings, inbox, and tasks in one calm place. Start a recording or pick up the
              conversation where you left off.
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 3.25 }}>
              <Button
                variant="contained"
                onClick={() => navigate("/transcription")}
                startIcon={<MicRoundedIcon />}
                sx={{
                  backgroundColor: "#F0FDFA",
                  color: "#0B2A25",
                  px: 2.25,
                  "&:hover": { backgroundColor: "#CCFBF1" },
                }}
              >
                Start a meeting
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/email")}
                startIcon={<InboxRoundedIcon />}
                sx={{
                  color: "#F0FDFA",
                  borderColor: "rgba(240, 253, 250, 0.28)",
                  px: 2.25,
                  "&:hover": {
                    borderColor: "#99F6E4",
                    backgroundColor: "rgba(255, 255, 255, 0.06)",
                  },
                }}
              >
                Open inbox
              </Button>
            </Stack>
          </Box>

          <Box
            sx={{
              width: { xs: "100%", md: 310 },
              flexShrink: 0,
              alignSelf: { xs: "stretch", md: "center" },
            }}
          >
            <Box
              sx={{
                borderRadius: "18px",
                border: "1px solid rgba(240, 253, 250, 0.14)",
                backgroundColor: "rgba(255, 255, 255, 0.06)",
                backdropFilter: "blur(14px)",
                p: 2.25,
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1.25 }}
              >
                <Typography
                  sx={{
                    fontSize: "0.66rem",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "rgba(209, 250, 245, 0.55)",
                    fontWeight: 700,
                  }}
                >
                  Today at a glance
                </Typography>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: "#5EEAD4",
                    boxShadow: "0 0 12px rgba(94, 234, 212, 0.9)",
                  }}
                />
              </Stack>
              {heroQuickStats.map((row, index) => (
                <Stack
                  key={row.label}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{
                    py: 1.05,
                    borderTop: index === 0 ? "none" : "1px solid rgba(240, 253, 250, 0.1)",
                  }}
                >
                  <Typography sx={{ color: "rgba(209, 250, 245, 0.7)", fontSize: "0.8rem" }}>
                    {row.label}
                  </Typography>
                  {row.loading ? (
                    <Skeleton
                      variant="text"
                      width={28}
                      sx={{ bgcolor: "rgba(240,253,250,0.15)" }}
                    />
                  ) : (
                    <Typography
                      sx={{
                        color: "#F0FDFA",
                        fontWeight: 800,
                        fontSize: "1.1rem",
                        fontFamily: "Manrope, Inter, sans-serif",
                        lineHeight: 1,
                      }}
                    >
                      {row.value}
                    </Typography>
                  )}
                </Stack>
              ))}
            </Box>
          </Box>
        </Stack>
      </Box>

      {loadError && (
        <Alert
          severity="warning"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshRoundedIcon />}
              onClick={() => {
                setLoadError(null);
                setReloadKey((key) => key + 1);
              }}
            >
              Retry
            </Button>
          }
        >
          {loadError}
        </Alert>
      )}

      <Grid container spacing={2.25} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid item xs={6} md={3} key={stat.label}>
            <Card
              onClick={() => navigate(stat.to)}
              sx={{
                height: "100%",
                cursor: "pointer",
                "&:hover": { transform: "translateY(-2px)" },
              }}
            >
              <CardContent
                sx={{ p: { xs: 2, md: 2.5 }, "&:last-child": { pb: { xs: 2, md: 2.5 } } }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="flex-start"
                  sx={{ mb: 1.75 }}
                >
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: "12px",
                      display: "grid",
                      placeItems: "center",
                      backgroundColor: stat.background,
                      color: stat.tone,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <ArrowForwardRoundedIcon sx={{ color: "text.disabled", fontSize: 18 }} />
                </Stack>
                {stat.loading ? (
                  <Skeleton variant="text" width={64} height={42} />
                ) : (
                  <Typography
                    variant="h4"
                    sx={{
                      fontSize: { xs: "1.7rem", md: "2rem" },
                      lineHeight: 1,
                      letterSpacing: "-0.04em",
                    }}
                  >
                    {stat.value}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.75 }}>
                  {stat.label}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: { xs: "none", sm: "block" }, mt: 0.25 }}
                >
                  {stat.helper}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ height: "100%" }}>
            <CardContent
              sx={{ p: { xs: 2.25, md: 3 }, "&:last-child": { pb: { xs: 2.25, md: 3 } } }}
            >
              <SectionHeader
                icon={<MicRoundedIcon sx={{ fontSize: 19 }} />}
                title="Recent meetings"
                subtitle="Your latest recorded conversations"
                actionLabel="View all"
                onAction={() => navigate("/meetings")}
              />

              <Box sx={{ mt: 2 }}>
                {loadingMeetings ? (
                  <Stack spacing={1.25}>
                    {[0, 1, 2].map((item) => (
                      <Skeleton key={item} variant="rounded" height={64} />
                    ))}
                  </Stack>
                ) : recentMeetings.length > 0 ? (
                  <Stack spacing={0.5}>
                    {recentMeetings.map((meeting) => (
                      <MeetingRow key={meeting.id} meeting={meeting} onClick={handleMeetingClick} />
                    ))}
                  </Stack>
                ) : (
                  <EmptyState
                    icon={<MicRoundedIcon />}
                    title="No meetings yet"
                    description="Start a recording or upload a transcript to create your first meeting workspace."
                    actionLabel="Start a meeting"
                    onAction={() => navigate("/transcription")}
                  />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Stack spacing={3}>
            <Card>
              <CardContent
                sx={{ p: { xs: 2.25, md: 3 }, "&:last-child": { pb: { xs: 2.25, md: 3 } } }}
              >
                <SectionHeader
                  icon={<InboxRoundedIcon sx={{ fontSize: 19 }} />}
                  title="Priority inbox"
                  subtitle="Messages most likely to need you"
                  actionLabel="Open inbox"
                  onAction={() => navigate("/email")}
                />
                <Box sx={{ mt: 2 }}>
                  {loadingEmails ? (
                    <Stack spacing={1.25}>
                      {[0, 1, 2].map((item) => (
                        <Skeleton key={item} variant="rounded" height={58} />
                      ))}
                    </Stack>
                  ) : recentEmails.length > 0 ? (
                    <Stack spacing={0.25}>
                      {recentEmails.map((email, index) => (
                        <React.Fragment key={email.id || `${email.subject}-${index}`}>
                          <EmailRow email={email} onClick={() => navigate("/email")} />
                          {index < recentEmails.length - 1 && <Divider sx={{ mx: 1.25 }} />}
                        </React.Fragment>
                      ))}
                    </Stack>
                  ) : (
                    <EmptyState
                      icon={<InboxRoundedIcon />}
                      title="Inbox is quiet"
                      description="Connect Microsoft 365 to bring Outlook messages into your workspace."
                      actionLabel="Connect account"
                      onAction={() => navigate("/email")}
                    />
                  )}
                </Box>
              </CardContent>
            </Card>

            <Card>
              <CardContent
                sx={{ p: { xs: 2.25, md: 3 }, "&:last-child": { pb: { xs: 2.25, md: 3 } } }}
              >
                <SectionHeader
                  icon={<TaskAltRoundedIcon sx={{ fontSize: 19 }} />}
                  title="Open tasks"
                  subtitle="A short list to keep momentum"
                  actionLabel="View tasks"
                  onAction={() => navigate("/todos")}
                />
                <Box sx={{ mt: 2 }}>
                  {loadingTodos ? (
                    <Stack spacing={1.25}>
                      {[0, 1, 2].map((item) => (
                        <Skeleton key={item} variant="rounded" height={54} />
                      ))}
                    </Stack>
                  ) : openTasks.length > 0 ? (
                    <Stack spacing={0.25}>
                      {openTasks.slice(0, 3).map((task, index) => (
                        <React.Fragment key={task.id}>
                          <TaskRow task={task} onClick={() => navigate("/todos")} />
                          {index < Math.min(openTasks.length, 3) - 1 && (
                            <Divider sx={{ mx: 1.25 }} />
                          )}
                        </React.Fragment>
                      ))}
                    </Stack>
                  ) : (
                    <EmptyState
                      icon={<TaskAltRoundedIcon />}
                      title="You are all caught up"
                      description="New action items from meetings and messages will appear here."
                      actionLabel="Add a task"
                      onAction={() => navigate("/todos")}
                    />
                  )}
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      {recentMessages.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent sx={{ p: { xs: 2.25, md: 3 }, "&:last-child": { pb: { xs: 2.25, md: 3 } } }}>
            <SectionHeader
              icon={<GroupsRoundedIcon sx={{ fontSize: 19 }} />}
              title="Teams conversations"
              subtitle="Recent activity from your chats"
              actionLabel="Open Teams"
              onAction={() => navigate("/teams")}
            />
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              {recentMessages.slice(0, 3).map((message, index) => (
                <Grid item xs={12} md={4} key={message.id || `message-${index}`}>
                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: "14px",
                      border: "1px solid",
                      borderColor: "divider",
                      height: "100%",
                      transition: "border-color 160ms ease, background-color 160ms ease",
                      "&:hover": { borderColor: "primary.main", backgroundColor: "action.hover" },
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                      <Avatar
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: "0.68rem",
                          fontWeight: 800,
                          backgroundColor: "primary.light",
                          color: "primary.contrastText",
                        }}
                      >
                        {getInitials(
                          message.sender_name || message.sender || message.from || "Teams",
                        )}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          noWrap
                          sx={{ fontWeight: 700, display: "block" }}
                        >
                          {message.sender_name ||
                            message.sender ||
                            message.from ||
                            "Teams conversation"}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                          sx={{ display: "block" }}
                        >
                          {formatRelative(message.created_at || message.received_at)}
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        lineHeight: 1.55,
                      }}
                    >
                      {message.content ||
                        message.body_preview ||
                        message.summary ||
                        "No preview available."}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      <MeetingDetailsDialog
        open={meetingDialogOpen}
        onClose={() => setMeetingDialogOpen(false)}
        meeting={selectedMeeting}
        loading={meetingLoading}
        onViewAll={() => {
          setMeetingDialogOpen(false);
          navigate("/meetings");
        }}
      />
    </Box>
  );
};

export default Home;
