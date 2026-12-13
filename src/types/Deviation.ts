export type StatusType = "Ny" | "Pågår" | "Lukket";

export type SeverityType = "Lav" | "Middels" | "Høy";

export const SEVERITIES: SeverityType[] = ["Lav", "Middels", "Høy"];

export type Comment = {
  id: number;
  text: string;
  date: string;
};

export type Deviation = {
  id: number;
  title: string;
  description: string;
  category: string;
  severity: SeverityType;
  date: string;
  createdAt: number;
  image: string | null;
  status: StatusType;
  comments: Comment[];
};

export type PageType = "dashboard" | "register" | "overview" | "detail";

export const CATEGORIES = [
  "HMS",
  "Bygg og vedlikehold",
  "Renhold",
  "Utstyr",
  "Annet",
];
