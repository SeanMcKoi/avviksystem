export type Severity = "Kritisk" | "Medium" | "Lav" | "Info";

export type Status = "Mottatt" | "Under behandling" | "Lukket";

export type Source = "Byggeplass" | "Tegning";

export type Comment = {
  author: string;
  text: string;
  time: string;
};

export type Deviation = {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: Severity;
  status: Status;
  source: Source;
  project: string;
  createdAt: string;
  image?: string;
  pin?: { x: number; y: number };
  location?: string;
  comments: Comment[];
};

export type Suggestion = Pick<
  Deviation,
  "title" | "description" | "category" | "severity"
>;

export type PlanFinding = Suggestion & {
  id: string;
  location: string;
  pin: { x: number; y: number };
};

export type Page = "login" | "hub" | "site" | "plan" | "list" | "avviksmart";

export type NewDeviation = Omit<Deviation, "id" | "status" | "comments">;
