import React from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import QuestionAnswerRoundedIcon from "@mui/icons-material/QuestionAnswerRounded";
import SummarizeRoundedIcon from "@mui/icons-material/SummarizeRounded";
import NotesRoundedIcon from "@mui/icons-material/NotesRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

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
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (error) {
    return value;
  }
};

const SectionLabel = ({ icon, children }) => (
  <Stack direction="row" spacing={1} alignItems="center">
    {icon}
    <Typography variant="subtitle2" sx={{ fontWeight: 750 }}>
      {children}
    </Typography>
  </Stack>
);

const MeetingDetailsDialog = ({ open, onClose, meeting, loading, onViewAll }) => {
  const hasDetails =
    meeting &&
    (meeting.mom ||
      (meeting.faqs && meeting.faqs.length > 0) ||
      meeting.email_draft ||
      meeting.full_transcript ||
      meeting.transcript);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ pb: 2 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 750 }} noWrap>
              {meeting?.title || "Untitled meeting"}
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mt: 0.75, flexWrap: "wrap", rowGap: 0.75 }}
            >
              <Chip
                icon={<CalendarMonthRoundedIcon />}
                label={formatDate(meeting?.started_at)}
                size="small"
                variant="outlined"
              />
              {meeting?.ended_at && (
                <Chip
                  icon={<CalendarMonthRoundedIcon />}
                  label={`Ended ${formatDate(meeting.ended_at)}`}
                  size="small"
                  variant="outlined"
                />
              )}
              {meeting?.mom && (
                <Chip
                  icon={<CheckCircleRoundedIcon />}
                  label="Summary ready"
                  size="small"
                  sx={{ backgroundColor: "rgba(15, 118, 110, 0.1)", color: "primary.main" }}
                />
              )}
            </Stack>
          </Box>
          <Button size="small" variant="outlined" onClick={onClose}>
            Close
          </Button>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 0.5 }}>
        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 8 }}>
            <CircularProgress size={32} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Loading meeting details…
            </Typography>
          </Box>
        ) : (
          <Box>
            {!hasDetails && (
              <Alert severity="info" sx={{ mb: 2.5 }}>
                This meeting does not have generated insights yet. Open the meeting workspace to
                process the transcript and create minutes, FAQs, and follow-ups.
              </Alert>
            )}

            {meeting?.mom && (
              <Accordion defaultExpanded sx={{ mb: 1.5 }}>
                <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                  <SectionLabel
                    icon={<SummarizeRoundedIcon sx={{ color: "primary.main", fontSize: 20 }} />}
                  >
                    Minutes of meeting
                  </SectionLabel>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography
                    variant="body2"
                    sx={{
                      lineHeight: 1.75,
                      mb:
                        meeting.mom.decisions?.length || meeting.mom.action_items?.length ? 2.5 : 0,
                    }}
                  >
                    {meeting.mom.summary || "No summary available."}
                  </Typography>

                  {meeting.mom.decisions?.length > 0 && (
                    <Box sx={{ mb: 2.5 }}>
                      <Typography variant="overline" color="text.secondary">
                        Decisions
                      </Typography>
                      <Stack spacing={1} sx={{ mt: 0.75 }}>
                        {meeting.mom.decisions.map((decision, index) => (
                          <Box
                            key={`${decision.decision || "decision"}-${index}`}
                            sx={{
                              p: 1.5,
                              borderRadius: "12px",
                              backgroundColor: "background.default",
                              borderLeft: "3px solid",
                              borderLeftColor: "primary.main",
                            }}
                          >
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {decision.decision || "Decision recorded"}
                            </Typography>
                            {decision.context && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ display: "block", mt: 0.5 }}
                              >
                                {decision.context}
                              </Typography>
                            )}
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {meeting.mom.action_items?.length > 0 && (
                    <Box>
                      <Typography variant="overline" color="text.secondary">
                        Action items
                      </Typography>
                      <Stack spacing={1} sx={{ mt: 0.75 }}>
                        {meeting.mom.action_items.map((item, index) => (
                          <Box
                            key={`${item.task || "action"}-${index}`}
                            sx={{
                              p: 1.5,
                              borderRadius: "12px",
                              backgroundColor: "background.default",
                              borderLeft: "3px solid",
                              borderLeftColor: "secondary.main",
                            }}
                          >
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {item.task || "Action item"}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ display: "block", mt: 0.5 }}
                            >
                              {item.owner ? `Owner: ${item.owner}` : "Unassigned"}
                              {item.deadline ? ` · Due: ${item.deadline}` : ""}
                              {item.priority ? ` · ${item.priority}` : ""}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )}
                </AccordionDetails>
              </Accordion>
            )}

            {meeting?.faqs?.length > 0 && (
              <Accordion sx={{ mb: 1.5 }}>
                <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                  <SectionLabel
                    icon={
                      <QuestionAnswerRoundedIcon sx={{ color: "secondary.main", fontSize: 20 }} />
                    }
                  >
                    Questions and answers ({meeting.faqs.length})
                  </SectionLabel>
                </AccordionSummary>
                <AccordionDetails>
                  <Stack spacing={1.5}>
                    {meeting.faqs.map((faq, index) => (
                      <Box key={`faq-${index}`}>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 700, color: "primary.main", mb: 0.5 }}
                        >
                          Q: {faq.question || "Question"}
                        </Typography>
                        <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                          A: {faq.answer || "Answer unavailable."}
                        </Typography>
                        {faq.context && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mt: 0.75 }}
                          >
                            {faq.context}
                          </Typography>
                        )}
                        {index < meeting.faqs.length - 1 && <Divider sx={{ mt: 1.75 }} />}
                      </Box>
                    ))}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            )}

            {meeting?.email_draft && (
              <Accordion sx={{ mb: 1.5 }}>
                <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                  <SectionLabel
                    icon={<EmailRoundedIcon sx={{ color: "success.main", fontSize: 20 }} />}
                  >
                    Follow-up email
                  </SectionLabel>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ p: 2, borderRadius: "12px", backgroundColor: "background.default" }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      To: {(meeting.email_draft.to || []).join(", ") || "Not set"}
                    </Typography>
                    {meeting.email_draft.cc?.length > 0 && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block", mt: 0.25 }}
                      >
                        CC: {meeting.email_draft.cc.join(", ")}
                      </Typography>
                    )}
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mt: 0.25 }}
                    >
                      Subject: {meeting.email_draft.subject || "No subject"}
                    </Typography>
                    <Divider sx={{ my: 1.5 }} />
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
                      {meeting.email_draft.body || "No body content."}
                    </Typography>
                  </Box>
                </AccordionDetails>
              </Accordion>
            )}

            {(meeting?.full_transcript || meeting?.transcript) && (
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                  <SectionLabel
                    icon={<NotesRoundedIcon sx={{ color: "info.main", fontSize: 20 }} />}
                  >
                    Full transcript
                  </SectionLabel>
                </AccordionSummary>
                <AccordionDetails>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: "12px",
                      backgroundColor: "background.default",
                      maxHeight: 360,
                      overflow: "auto",
                    }}
                  >
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.75 }}>
                      {meeting.full_transcript || meeting.transcript}
                    </Typography>
                  </Box>
                </AccordionDetails>
              </Accordion>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5, pt: 1.5 }}>
        <Button onClick={onViewAll} variant="outlined">
          View all meetings
        </Button>
        <Button onClick={onClose} variant="contained">
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MeetingDetailsDialog;
