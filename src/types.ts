// Shared TypeScript types for Teens Church Management Platform

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'teen';
  fullName: string;
  teenId?: string; // Links teen user to their teen profile
  membershipId?: string;
  membership_id?: string;
  mustChangePassword?: boolean;
  must_change_password?: boolean;
  isActive?: boolean;
  is_active?: boolean;
}

export interface TeenProfile {
  id: string;
  username: string; // Used for teen login
  fullName: string;
  age: number;
  gender: 'Male' | 'Female';
  phoneNumber: string;
  department: string; // e.g. Choir, Media, Ushering, Drama, None
  groupName: string; // e.g. Grace Class, Zion Group, Daniel's Band
  profileImage: string; // Placeholder URL
  joinedDate: string;
  membershipId?: string;
  membership_id?: string;
  mustChangePassword?: boolean;
  must_change_password?: boolean;
  isActive?: boolean;
  is_active?: boolean;
  email?: string;
}

export interface AttendanceRecord {
  id: string;
  teenId: string;
  teenName: string;
  date: string; // YYYY-MM-DD
  status: 'Present' | 'Absent';
  markedBy: string; // Admin username
}

export interface TestResult {
  id: string;
  teenId: string;
  teenName: string;
  subject: 'Bible Study' | 'Memory Verse' | 'Leadership Training' | 'Weekly Quiz';
  score: number; // 0 to 100
  date: string; // YYYY-MM-DD
  remarks?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'Event' | 'Prayer' | 'General' | 'Notice';
  createdDate: string;
  author: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  location: string;
  registrationOpen: boolean;
  registeredTeens: string[]; // List of teenIds
  imageUrl: string;
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctAnswerIndex: number; // 0-based index
}

export interface QuizTest {
  id: string;
  title: string;
  description: string;
  subject: 'Bible Study' | 'Memory Verse' | 'Leadership Training' | 'Weekly Quiz';
  questions: QuizQuestion[];
  createdDate: string;
  dueDate: string; // YYYY-MM-DD
  active: boolean;
}
