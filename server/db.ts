import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, TeenProfile, AttendanceRecord, TestResult, Announcement, Event, QuizTest } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'db-store.json');

export interface DatabaseSchema {
  users: Array<User & { passwordHash: string }>;
  teens: TeenProfile[];
  attendance: AttendanceRecord[];
  testResults: TestResult[];
  announcements: Announcement[];
  events: Event[];
  tests?: QuizTest[];
}

// Global in-memory DB cache
let db: DatabaseSchema = {
  users: [],
  teens: [],
  attendance: [],
  testResults: [],
  announcements: [],
  events: [],
  tests: []
};

// Helper to save DB
function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving database to file:', error);
  }
}

// Initialize database with default seed data if file doesn't exist
export function initDb() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      db = JSON.parse(data);
      console.log('Loaded database from', DB_FILE);

      // Defensively ensure vital root users are present with exact expected passwords
      const adminPasswordHash = bcrypt.hashSync('admin123', 10);
      const teenPasswordHash = bcrypt.hashSync('teen123', 10);

      if (!db.users) db.users = [];
      if (!db.teens) db.teens = [];
      if (!db.attendance) db.attendance = [];
      if (!db.testResults) db.testResults = [];
      if (!db.announcements) db.announcements = [];
      if (!db.events) db.events = [];
      if (!db.tests) db.tests = [];

      let modified = false;

      // Ensure fields on existing users and teens are backfilled
      db.users.forEach((u: any) => {
        if (u.isActive === undefined) { u.isActive = true; modified = true; }
        if (u.is_active === undefined) { u.is_active = true; modified = true; }
        if (u.mustChangePassword === undefined) { u.mustChangePassword = false; modified = true; }
        if (u.must_change_password === undefined) { u.must_change_password = false; modified = true; }
        if (u.role === 'teen' && !u.membershipId) {
          if (u.username === 'samuel') { u.membershipId = 'TC001'; u.membership_id = 'TC001'; }
          else if (u.username === 'esther') { u.membershipId = 'TC002'; u.membership_id = 'TC002'; }
          else if (u.username === 'david') { u.membershipId = 'TC003'; u.membership_id = 'TC003'; }
          else if (u.username === 'sarah') { u.membershipId = 'TC004'; u.membership_id = 'TC004'; }
          else {
            u.membershipId = 'TC' + String(Math.floor(100 + Math.random() * 900));
            u.membership_id = u.membershipId;
          }
          modified = true;
        }
      });

      db.teens.forEach((t: any) => {
        if (t.isActive === undefined) { t.isActive = true; modified = true; }
        if (t.is_active === undefined) { t.is_active = true; modified = true; }
        if (!t.membershipId) {
          const matchedUser = db.users.find((u: any) => u.teenId === t.id);
          if (matchedUser) {
            t.membershipId = matchedUser.membershipId;
            t.membership_id = matchedUser.membership_id;
          } else {
            t.membershipId = 'TC' + String(Math.floor(100 + Math.random() * 900));
            t.membership_id = t.membershipId;
          }
          modified = true;
        }
      });

      // 1. Verify admin
      const hasAdmin = db.users.some(u => u.username === 'admin');
      if (!hasAdmin) {
        db.users.push({
          id: 'usr_admin1',
          username: 'admin',
          role: 'admin',
          fullName: 'Pastor John Mark',
          passwordHash: adminPasswordHash,
          isActive: true,
          is_active: true,
          mustChangePassword: false,
          must_change_password: false
        });
        modified = true;
      }

      // 2. Verify samuel
      const hasSamuel = db.users.some(u => u.username === 'samuel');
      if (!hasSamuel) {
        db.users.push({
          id: 'usr_samuel',
          username: 'samuel',
          role: 'teen',
          fullName: 'Samuel Adebayo',
          teenId: 'tn_1',
          passwordHash: teenPasswordHash,
          membershipId: 'TC001',
          membership_id: 'TC001',
          isActive: true,
          is_active: true,
          mustChangePassword: false,
          must_change_password: false
        });
        modified = true;
      }

      // 3. Verify esther
      const hasEsther = db.users.some(u => u.username === 'esther');
      if (!hasEsther) {
        db.users.push({
          id: 'usr_esther',
          username: 'esther',
          role: 'teen',
          fullName: 'Esther Vance',
          teenId: 'tn_2',
          passwordHash: teenPasswordHash,
          membershipId: 'TC002',
          membership_id: 'TC002',
          isActive: true,
          is_active: true,
          mustChangePassword: false,
          must_change_password: false
        });
        modified = true;
      }

      if (modified) {
        console.log('[DB BACKUP] Missing default credentials re-seeded successfully.');
        saveDb();
      }

      return;
    } catch (e) {
      console.error('Failed to parse database file. Re-initializing...');
    }
  }

  console.log('Initializing database with mock seed data...');

  // Create default passwords
  const adminPasswordHash = bcrypt.hashSync('admin123', 10);
  const teenPasswordHash = bcrypt.hashSync('teen123', 10);

  // Users
  db.users = [
    {
      id: 'usr_admin1',
      username: 'admin',
      role: 'admin',
      fullName: 'Pastor John Mark',
      passwordHash: adminPasswordHash,
      isActive: true,
      is_active: true,
      mustChangePassword: false,
      must_change_password: false
    },
    {
      id: 'usr_samuel',
      username: 'samuel',
      role: 'teen',
      fullName: 'Samuel Adebayo',
      teenId: 'tn_1',
      passwordHash: teenPasswordHash,
      membershipId: 'TC001',
      membership_id: 'TC001',
      isActive: true,
      is_active: true,
      mustChangePassword: false,
      must_change_password: false
    },
    {
      id: 'usr_esther',
      username: 'esther',
      role: 'teen',
      fullName: 'Esther Vance',
      teenId: 'tn_2',
      passwordHash: teenPasswordHash,
      membershipId: 'TC002',
      membership_id: 'TC002',
      isActive: true,
      is_active: true,
      mustChangePassword: false,
      must_change_password: false
    },
    {
      id: 'usr_david',
      username: 'david',
      role: 'teen',
      fullName: 'David Kojo',
      teenId: 'tn_3',
      passwordHash: teenPasswordHash,
      membershipId: 'TC003',
      membership_id: 'TC003',
      isActive: true,
      is_active: true,
      mustChangePassword: false,
      must_change_password: false
    }
  ];

  // Teens
  db.teens = [
    {
      id: 'tn_1',
      username: 'samuel',
      fullName: 'Samuel Adebayo',
      age: 15,
      gender: 'Male',
      phoneNumber: '+234 812 3456 789',
      department: 'Choir',
      groupName: "Daniel's Band",
      profileImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
      joinedDate: '2025-01-10',
      membershipId: 'TC001',
      membership_id: 'TC001',
      isActive: true,
      is_active: true,
      mustChangePassword: false,
      must_change_password: false
    },
    {
      id: 'tn_2',
      username: 'esther',
      fullName: 'Esther Vance',
      age: 16,
      gender: 'Female',
      phoneNumber: '+234 809 8765 432',
      department: 'Drama',
      groupName: 'Grace Class',
      profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
      joinedDate: '2025-02-14',
      membershipId: 'TC002',
      membership_id: 'TC002',
      isActive: true,
      is_active: true,
      mustChangePassword: false,
      must_change_password: false
    },
    {
      id: 'tn_3',
      username: 'david',
      fullName: 'David Kojo',
      age: 14,
      gender: 'Male',
      phoneNumber: '+234 703 1112 223',
      department: 'Media',
      groupName: 'Zion Group',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      joinedDate: '2025-03-01',
      membershipId: 'TC003',
      membership_id: 'TC003',
      isActive: true,
      is_active: true,
      mustChangePassword: false,
      must_change_password: false
    },
    {
      id: 'tn_4',
      username: 'sarah',
      fullName: 'Sarah Jenkins',
      age: 17,
      gender: 'Female',
      phoneNumber: '+1 555 382 1928',
      department: 'Ushering',
      groupName: 'Grace Class',
      profileImage: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=200',
      joinedDate: '2024-11-20',
      membershipId: 'TC004',
      membership_id: 'TC004',
      isActive: true,
      is_active: true,
      mustChangePassword: false,
      must_change_password: false
    }
  ];

  // Also pre-create users for sarah to make sure logins can happen
  db.users.push({
    id: 'usr_sarah',
    username: 'sarah',
    role: 'teen',
    fullName: 'Sarah Jenkins',
    teenId: 'tn_4',
    passwordHash: teenPasswordHash,
    membershipId: 'TC004',
    membership_id: 'TC004',
    isActive: true,
    is_active: true,
    mustChangePassword: false,
    must_change_password: false
  });

  // Attendance
  db.attendance = [
    // Attendance on Sunday May 10, 2026
    { id: 'att_1', teenId: 'tn_1', teenName: 'Samuel Adebayo', date: '2026-05-10', status: 'Present', markedBy: 'admin' },
    { id: 'att_2', teenId: 'tn_2', teenName: 'Esther Vance', date: '2026-05-10', status: 'Present', markedBy: 'admin' },
    { id: 'att_3', teenId: 'tn_3', teenName: 'David Kojo', date: '2026-05-10', status: 'Absent', markedBy: 'admin' },
    { id: 'att_4', teenId: 'tn_4', teenName: 'Sarah Jenkins', date: '2026-05-10', status: 'Present', markedBy: 'admin' },
    
    // Attendance on Sunday May 17, 2026
    { id: 'att_5', teenId: 'tn_1', teenName: 'Samuel Adebayo', date: '2026-05-17', status: 'Present', markedBy: 'admin' },
    { id: 'att_6', teenId: 'tn_2', teenName: 'Esther Vance', date: '2026-05-17', status: 'Present', markedBy: 'admin' },
    { id: 'att_7', teenId: 'tn_3', teenName: 'David Kojo', date: '2026-05-17', status: 'Present', markedBy: 'admin' },
    { id: 'att_8', teenId: 'tn_4', teenName: 'Sarah Jenkins', date: '2026-05-17', status: 'Absent', markedBy: 'admin' },

    // Attendance on Sunday May 24, 2026
    { id: 'att_9', teenId: 'tn_1', teenName: 'Samuel Adebayo', date: '2026-05-24', status: 'Present', markedBy: 'admin' },
    { id: 'att_10', teenId: 'tn_2', teenName: 'Esther Vance', date: '2026-05-24', status: 'Absent', markedBy: 'admin' },
    { id: 'att_11', teenId: 'tn_3', teenName: 'David Kojo', date: '2026-05-24', status: 'Present', markedBy: 'admin' },
    { id: 'att_12', teenId: 'tn_4', teenName: 'Sarah Jenkins', date: '2026-05-24', status: 'Present', markedBy: 'admin' }
  ];

  // Test Results
  db.testResults = [
    { id: 'res_1', teenId: 'tn_1', teenName: 'Samuel Adebayo', subject: 'Bible Study', score: 85, date: '2026-05-08', remarks: 'Exceptional knowledge of the epistles.' },
    { id: 'res_2', teenId: 'tn_1', teenName: 'Samuel Adebayo', subject: 'Memory Verse', score: 90, date: '2026-05-15', remarks: 'Recited Psalm 119 lines perfectly.' },
    { id: 'res_3', teenId: 'tn_2', teenName: 'Esther Vance', subject: 'Bible Study', score: 78, date: '2026-05-08', remarks: 'Good preparation.' },
    { id: 'res_4', teenId: 'tn_2', teenName: 'Esther Vance', subject: 'Memory Verse', score: 95, date: '2026-05-15', remarks: 'Phenomenal accuracy.' },
    { id: 'res_5', teenId: 'tn_3', teenName: 'David Kojo', subject: 'Weekly Quiz', score: 62, date: '2026-05-12', remarks: 'Room for improvement in Bible trivia.' },
    { id: 'res_6', teenId: 'tn_3', teenName: 'David Kojo', subject: 'Leadership Training', score: 80, date: '2026-05-22', remarks: 'Great teamwork initiative.' },
    { id: 'res_7', teenId: 'tn_4', teenName: 'Sarah Jenkins', subject: 'Bible Study', score: 92, date: '2026-04-18', remarks: 'Excellent essay assignment.' }
  ];

  // Announcements
  db.announcements = [
    {
      id: 'ann_1',
      title: 'Youth Camp 2026 Registration Open!',
      content: 'This year\'s summer camp "Ignite & Shine" will take place from August 12th to 18th. Group registrations are discounted. Ensure you obtain permission from your parents before signing up! Accommodation and food are fully covered.',
      category: 'Event',
      createdDate: '2026-05-20',
      author: 'Pastor John Mark'
    },
    {
      id: 'ann_2',
      title: 'Bible Study Outline: Book of Romans',
      content: 'Please study Chapters 5 through 8 for our interactive study session this Saturday. Ensure you write down three key questions for discussion.',
      category: 'Notice',
      createdDate: '2026-05-25',
      author: 'Pastor John Mark'
    },
    {
      id: 'ann_3',
      title: 'Special Prayer for Exams',
      content: 'We will hold a special intercession circle this Friday at 5:00 PM for all high school and middle school teens sitting for upcoming promotional examinations. Come ready to lift one another up!',
      category: 'Prayer',
      createdDate: '2026-05-22',
      author: 'Pastor John Mark'
    }
  ];

  // Events
  db.events = [
    {
      id: 'evt_1',
      title: 'Ignite Youth Summit 2026',
      description: 'An explosive two-day convergence of all regional church teens featuring powerful teachings, panel discussions, interactive worship sessions, team challenges, and career mentorship talks. Special guests speaking on "Navigating Modern Values".',
      date: '2026-06-15',
      time: '09:00',
      location: 'Main Church Auditorium and Youth Hall',
      registrationOpen: true,
      registeredTeens: ['tn_1', 'tn_2'],
      imageUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=800'
    },
    {
      id: 'evt_2',
      title: 'Teens Games Tourney & Barbeque',
      description: 'A fun networking and recreation event for our youth. Includes 5-a-side football, table tennis championship, bible jeopardy, and plenty of fire-roasted chicken and marshmallows! Feel free to bring non-church friends!',
      date: '2026-06-27',
      time: '12:00',
      location: 'Church Recreational Fields',
      registrationOpen: true,
      registeredTeens: ['tn_3'],
      imageUrl: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=800'
    },
    {
      id: 'evt_3',
      title: 'Worship and S\'mores Under the Stars',
      description: 'A quiet evening of acoustic worship songs, stargazing testimony sharing, and heart-to-heart devotional insights by the bonfire. Bring a warm jacket or a comfortable outdoor mat!',
      date: '2026-05-15',
      time: '19:00',
      location: 'West Lawn Campsite',
      registrationOpen: false,
      registeredTeens: ['tn_1', 'tn_2', 'tn_4'],
      imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=800'
    }
  ];

  saveDb();
}

// DB getters and setters
export const getDatabase = () => db;

export const updateDb = (newDb: DatabaseSchema) => {
  db = newDb;
  saveDb();
};

export const resetDb = () => {
  if (fs.existsSync(DB_FILE)) {
    try {
      fs.unlinkSync(DB_FILE);
    } catch (e) {
      console.error('Failed to unlink DB file:', e);
    }
  }
  db = {
    users: [],
    teens: [],
    attendance: [],
    testResults: [],
    announcements: [],
    events: [],
    tests: []
  };
  initDb();
};
