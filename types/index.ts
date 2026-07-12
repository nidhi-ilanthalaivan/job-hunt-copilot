export type ApplicationStatus =
  | "SAVED"
  | "APPLIED"
  | "OA"
  | "PHONE_SCREEN"
  | "INTERVIEW"
  | "OFFER"
  | "REJECTED"
  | "WITHDRAWN";

export type DeadlineType =
  | "OA_DUE"
  | "INTERVIEW_RSVP"
  | "OFFER_DECISION"
  | "FOLLOW_UP"
  | "DOCUMENT_SUBMISSION"
  | "OTHER";

export type InterviewType =
  | "PHONE_SCREEN"
  | "TECHNICAL"
  | "ONSITE"
  | "BEHAVIORAL"
  | "FINAL"
  | "OTHER";
