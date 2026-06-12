export type Severity = "Low" | "Medium" | "High" | "Critical";
export type Progress = "New" | "Triaged" | "In Progress" | "Scheduled" | "Resolved";

export interface StudentCase {
  id: string;
  name: string;
  situation: string;
  severity: Severity;
  progress: Progress;
  lastUpdated: string;
}

export interface Institution {
  id: string;
  name: string;
  activeStudents: number;
  openCases: number;
  criticalCases: number;
}

export const mockStudents: StudentCase[] = [
  {
    id: "s_1",
    name: "Alex Johnson",
    situation: "Severe Academic Burnout & Isolation",
    severity: "High",
    progress: "In Progress",
    lastUpdated: "2 hours ago",
  },
  {
    id: "s_2",
    name: "Sam Peterson",
    situation: "Panic attack in dorm",
    severity: "Critical",
    progress: "New",
    lastUpdated: "15 mins ago",
  },
  {
    id: "s_3",
    name: "Jordan Lee",
    situation: "Financial anxiety / considering dropping out",
    severity: "Medium",
    progress: "Triaged",
    lastUpdated: "1 day ago",
  },
  {
    id: "s_4",
    name: "Taylor Swift",
    situation: "Routine check-in request",
    severity: "Low",
    progress: "Scheduled",
    lastUpdated: "3 days ago",
  },
  {
    id: "s_5",
    name: "Chris Evans",
    situation: "Grief counseling needed",
    severity: "High",
    progress: "New",
    lastUpdated: "1 hour ago",
  },
  {
    id: "s_maya",
    name: "Maya Patel",
    situation: "Detected Crisis Signals (Journal/Chat)",
    severity: "Critical",
    progress: "New",
    lastUpdated: "Just now",
  },
];

export const mockInstitutions: Institution[] = [
  {
    id: "i_1",
    name: "Northfield University",
    activeStudents: 1248,
    openCases: 84,
    criticalCases: 11,
  },
  {
    id: "i_2",
    name: "State College of Arts",
    activeStudents: 850,
    openCases: 32,
    criticalCases: 2,
  },
  {
    id: "i_3",
    name: "Westbridge Tech",
    activeStudents: 3200,
    openCases: 145,
    criticalCases: 18,
  },
];
