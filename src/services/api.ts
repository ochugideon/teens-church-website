import axios from 'axios';

// Detect if running on a static host (like Netlify) where any standard express backend is not listening or available
const shouldUseLocallyPersistentSimulation = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const isDocHostStatic = 
    window.location.hostname.includes('netlify') ||
    window.location.hostname.includes('github') ||
    window.location.hostname.includes('vercel') ||
    window.location.hostname.includes('surge') ||
    window.location.protocol === 'file:';
    
  if (isDocHostStatic) return true;
  if (localStorage.getItem('force_mock') === 'true') return true;
  return false;
};

// Seed Data definition
// (We copy the exact structure of server/db seeds here for client side loading)
const seedUsers = [
  { id: 'usr_admin1', username: 'admin', role: 'admin' as const, fullName: 'Pastor John Mark', passwordHash: 'admin123' },
  { id: 'usr_samuel', username: 'samuel', role: 'teen' as const, fullName: 'Samuel Adebayo', teenId: 'tn_1', passwordHash: 'teen123' },
  { id: 'usr_esther', username: 'esther', role: 'teen' as const, fullName: 'Esther Vance', teenId: 'tn_2', passwordHash: 'teen123' },
  { id: 'usr_david', username: 'david', role: 'teen' as const, fullName: 'David Kojo', teenId: 'tn_3', passwordHash: 'teen123' },
  { id: 'usr_sarah', username: 'sarah', role: 'teen' as const, fullName: 'Sarah Jenkins', teenId: 'tn_4', passwordHash: 'teen123' }
];

const seedTeens = [
  { id: 'tn_1', username: 'samuel', fullName: 'Samuel Adebayo', age: 15, gender: 'Male', phoneNumber: '+234 812 3456 789', department: 'Choir', groupName: "Daniel's Band", profileImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200', joinedDate: '2025-01-10' },
  { id: 'tn_2', username: 'esther', fullName: 'Esther Vance', age: 16, gender: 'Female', phoneNumber: '+234 809 8765 432', department: 'Drama', groupName: 'Grace Class', profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200', joinedDate: '2025-02-14' },
  { id: 'tn_3', username: 'david', fullName: 'David Kojo', age: 14, gender: 'Male', phoneNumber: '+234 703 1112 223', department: 'Media', groupName: 'Zion Group', profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', joinedDate: '2025-03-01' },
  { id: 'tn_4', username: 'sarah', fullName: 'Sarah Jenkins', age: 17, gender: 'Female', phoneNumber: '+1 555 382 1928', department: 'Ushering', groupName: 'Grace Class', profileImage: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=200', joinedDate: '2024-11-20' }
];

const seedAttendance = [
  { id: 'att_1', teenId: 'tn_1', teenName: 'Samuel Adebayo', date: '2026-05-10', status: 'Present', markedBy: 'admin' },
  { id: 'att_2', teenId: 'tn_2', teenName: 'Esther Vance', date: '2026-05-10', status: 'Present', markedBy: 'admin' },
  { id: 'att_3', teenId: 'tn_3', teenName: 'David Kojo', date: '2026-05-10', status: 'Absent', markedBy: 'admin' },
  { id: 'att_4', teenId: 'tn_4', teenName: 'Sarah Jenkins', date: '2026-05-10', status: 'Present', markedBy: 'admin' },
  { id: 'att_5', teenId: 'tn_1', teenName: 'Samuel Adebayo', date: '2026-05-17', status: 'Present', markedBy: 'admin' },
  { id: 'att_6', teenId: 'tn_2', teenName: 'Esther Vance', date: '2026-05-17', status: 'Present', markedBy: 'admin' },
  { id: 'att_7', teenId: 'tn_3', teenName: 'David Kojo', date: '2026-05-17', status: 'Present', markedBy: 'admin' },
  { id: 'att_8', teenId: 'tn_4', teenName: 'Sarah Jenkins', date: '2026-05-17', status: 'Absent', markedBy: 'admin' },
  { id: 'att_9', teenId: 'tn_1', teenName: 'Samuel Adebayo', date: '2026-05-24', status: 'Present', markedBy: 'admin' },
  { id: 'att_10', teenId: 'tn_2', teenName: 'Esther Vance', date: '2026-05-24', status: 'Absent', markedBy: 'admin' },
  { id: 'att_11', teenId: 'tn_3', teenName: 'David Kojo', date: '2026-05-24', status: 'Present', markedBy: 'admin' },
  { id: 'att_12', teenId: 'tn_4', teenName: 'Sarah Jenkins', date: '2026-05-24', status: 'Present', markedBy: 'admin' }
];

const seedTestResults = [
  { id: 'res_1', teenId: 'tn_1', teenName: 'Samuel Adebayo', subject: 'Bible Study', score: 85, date: '2026-05-08', remarks: 'Exceptional knowledge of the epistles.' },
  { id: 'res_2', teenId: 'tn_1', teenName: 'Samuel Adebayo', subject: 'Memory Verse', score: 90, date: '2026-05-15', remarks: 'Recited Psalm 119 lines perfectly.' },
  { id: 'res_3', teenId: 'tn_2', teenName: 'Esther Vance', subject: 'Bible Study', score: 78, date: '2026-05-08', remarks: 'Good preparation.' },
  { id: 'res_4', teenId: 'tn_2', teenName: 'Esther Vance', subject: 'Memory Verse', score: 95, date: '2026-05-15', remarks: 'Phenomenal accuracy.' },
  { id: 'res_5', teenId: 'tn_3', teenName: 'David Kojo', subject: 'Weekly Quiz', score: 62, date: '2026-05-12', remarks: 'Room for improvement in Bible trivia.' },
  { id: 'res_6', teenId: 'tn_3', teenName: 'David Kojo', subject: 'Leadership Training', score: 80, date: '2026-05-22', remarks: 'Great teamwork initiative.' },
  { id: 'res_7', teenId: 'tn_4', teenName: 'Sarah Jenkins', subject: 'Bible Study', score: 92, date: '2026-04-18', remarks: 'Excellent essay assignment.' }
];

const seedAnnouncements = [
  { id: 'ann_1', title: 'Youth Camp 2026 Registration Open!', content: 'This year\'s summer camp "Ignite & Shine" will take place from August 12th to 18th. Group registrations are discounted. Ensure you obtain permission from your parents before signing up! Accommodation and food are fully covered.', category: 'Event', createdDate: '2026-05-20', author: 'Pastor John Mark' },
  { id: 'ann_2', title: 'Bible Study Outline: Book of Romans', content: 'Please study Chapters 5 through 8 for our interactive study session this Saturday. Ensure you write down three key questions for discussion.', category: 'Notice', createdDate: '2026-05-25', author: 'Pastor John Mark' },
  { id: 'ann_3', title: 'Special Prayer for Exams', content: 'We will hold a special intercession circle this Friday at 5:00 PM for all high school and middle school teens sitting for upcoming promotional examinations. Come ready to lift one another up!', category: 'Prayer', createdDate: '2026-05-22', author: 'Pastor John Mark' }
];

const seedEvents = [
  { id: 'evt_1', title: 'Ignite Youth Summit 2026', description: 'An explosive two-day convergence of all regional church teens featuring powerful teachings, panel discussions, interactive worship sessions, team challenges, and career mentorship talks. Special guests speaking on "Navigating Modern Values".', date: '2026-06-15', time: '09:00', location: 'Main Church Auditorium and Youth Hall', registrationOpen: true, registeredTeens: ['tn_1', 'tn_2'], imageUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=800' },
  { id: 'evt_2', title: 'Teens Games Tourney & Barbeque', description: 'A fun networking and recreation event for our youth. Includes 5-a-side football, table tennis championship, bible jeopardy, and plenty of fire-roasted chicken and marshmallows! Feel free to bring non-church friends!', date: '2026-06-27', time: '12:00', location: 'Church Recreational Fields', registrationOpen: true, registeredTeens: ['tn_3'], imageUrl: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=800' },
  { id: 'evt_3', title: 'Worship and S\'mores Under the Stars', description: 'A quiet evening of acoustic worship songs, stargazing testimony sharing, and heart-to-heart devotional insights by the bonfire. Bring a warm jacket or a comfortable outdoor mat!', date: '2026-05-15', time: '19:00', location: 'West Lawn Campsite', registrationOpen: false, registeredTeens: ['tn_1', 'tn_2', 'tn_4'], imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=800' }
];

const seedTests = [
  {
    id: "quiz_1",
    title: "Scripture Trivia & Life of Paul",
    description: "A quick 4-question interactive check regarding Apostle Paul's missionary journeys and basic scripture logic.",
    subject: "Bible Study",
    questions: [
      { id: "q1", questionText: "In what city was Saul of Tarsus blinded by a light on his way?", options: ["Jerusalem", "Damascus", "Antioch", "Rome"], correctAnswerIndex: 1 },
      { id: "q2", questionText: "Who was Paul's main companion during his first missionary journey?", options: ["Silas", "Barnabas", "Timothy", "Luke"], correctAnswerIndex: 1 },
      { id: "q3", questionText: "How many books of the New Testament did Paul write or are traditionally attributed to him?", options: ["7", "10", "14", "27"], correctAnswerIndex: 2 },
      { id: "q4", questionText: "'For God so loved the world that He gave His only begotten Son...' is found where in the bible?", options: ["Matthew 3:16", "Luke 2:10", "John 3:16", "Romans 8:28"], correctAnswerIndex: 2 }
    ],
    createdDate: '2026-05-20',
    dueDate: '2026-06-25',
    active: true
  }
];

// Helper to access and seed lists in LocalStorage
const getStoredList = (key: string, seed: any[]) => {
  if (typeof window === 'undefined') return seed;
  const stored = localStorage.getItem(`simdb_${key}`);
  if (!stored) {
    localStorage.setItem(`simdb_${key}`, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(stored);
  } catch (err) {
    localStorage.setItem(`simdb_${key}`, JSON.stringify(seed));
    return seed;
  }
};

const setStoredList = (key: string, data: any[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`simdb_${key}`, JSON.stringify(data));
  }
};

// Main Axios Instance
const api = axios.create({
  baseURL: '/api'
});

// Request Interceptor to add Authorization header dynamically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('teens_church_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Match adapter helper to construct response
const makeResponse = (data: any, status = 200, config: any): any => {
  return Promise.resolve({
    data,
    status,
    statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
    headers: { 'content-type': 'application/json' },
    config
  });
};

const makeError = (message: string, status = 400, config: any): any => {
  return Promise.reject({
    response: {
      data: { error: message },
      status,
      statusText: 'Bad Request',
      headers: { 'content-type': 'application/json' },
      config
    }
  });
};

// Unified Local Storage Mock Router Adapter
const runLocalStorageMockServer = (config: any): Promise<any> => {
  const url = config.url || '';
  const cleanUrl = url.replace(/^\/api/, '').split('?')[0];
  const method = (config.method || 'get').toLowerCase();

  // Load database arrays
  const users = getStoredList('users', seedUsers);
  const teens = getStoredList('teens', seedTeens);
  const attendance = getStoredList('attendance', seedAttendance);
  const testResults = getStoredList('testResults', seedTestResults);
  const announcements = getStoredList('announcements', seedAnnouncements);
  const events = getStoredList('events', seedEvents);
  const tests = getStoredList('tests', seedTests);

  // Ensure the mock lists always have the required fields! (Dynamic backfill)
  let mockModified = false;
  users.forEach((u: any) => {
    if (u.isActive === undefined) { u.isActive = true; mockModified = true; }
    if (u.is_active === undefined) { u.is_active = true; mockModified = true; }
    if (u.mustChangePassword === undefined) { u.mustChangePassword = false; mockModified = true; }
    if (u.must_change_password === undefined) { u.must_change_password = false; mockModified = true; }
    if (u.role === 'teen' && !u.membershipId) {
      if (u.username === 'samuel') { u.membershipId = 'TC001'; u.membership_id = 'TC001'; }
      else if (u.username === 'esther') { u.membershipId = 'TC002'; u.membership_id = 'TC002'; }
      else if (u.username === 'david') { u.membershipId = 'TC003'; u.membership_id = 'TC003'; }
      else if (u.username === 'sarah') { u.membershipId = 'TC004'; u.membership_id = 'TC004'; }
      else {
        u.membershipId = 'TC' + String(Math.floor(100 + Math.random() * 900));
        u.membership_id = u.membershipId;
      }
      mockModified = true;
    }
  });
  teens.forEach((t: any) => {
    if (t.isActive === undefined) { t.isActive = true; mockModified = true; }
    if (t.is_active === undefined) { t.is_active = true; mockModified = true; }
    if (!t.membershipId) {
      const matchedUser = users.find((u: any) => u.teenId === t.id);
      if (matchedUser) {
        t.membershipId = matchedUser.membershipId;
        t.membership_id = matchedUser.membership_id;
      } else {
        t.membershipId = 'TC' + String(Math.floor(100 + Math.random() * 900));
        t.membership_id = t.membershipId;
      }
      mockModified = true;
    }
  });
  if (mockModified) {
    setStoredList('users', users);
    setStoredList('teens', teens);
  }

  // Parse payload data
  let payload: any = {};
  if (config.data) {
    if (typeof config.data === 'string') {
      try {
        payload = JSON.parse(config.data);
      } catch (e) {
        payload = {};
      }
    } else {
      payload = config.data;
    }
  }

  // --- 1. AUTH MODULE ---
  if (cleanUrl === '/auth/login' && method === 'post') {
    const { membershipId, username, password } = payload;
    if (!username || !password) {
      return makeError('Username and password are required', 400, config);
    }

    const normUser = username.toLowerCase().trim();
    const foundUser = users.find((u: any) => u.username.toLowerCase() === normUser);

    if (!foundUser) {
      return makeError('Invalid username or password', 401, config);
    }

    // Active status check
    const activeStatus = foundUser.isActive !== false && foundUser.is_active !== false;
    if (!activeStatus) {
      return makeError('Your account has been deactivated. Please contact an administrator.', 403, config);
    }

    // Membership ID validation for teens
    if (foundUser.role === 'teen') {
      const uMid = foundUser.membershipId || foundUser.membership_id;
      if (!membershipId) {
        return makeError(`This is a Teenager account. Please use the 'Teenager SignIn' tab and enter your Membership ID (e.g., ${uMid || 'TC001'}).`, 401, config);
      }
      if (uMid && membershipId.toLowerCase().trim() !== uMid.toLowerCase().trim()) {
        return makeError('Invalid Membership ID for this account', 401, config);
      }
    }

    // Check credentials under local simulation (allow direct comparison or standard seed defaults)
    const isPassValid = foundUser.passwordHash === password ||
      (foundUser.username === 'admin' && password === 'admin123') ||
      (foundUser.username === 'samuel' && password === 'teen123') ||
      (foundUser.username === 'esther' && password === 'teen123') ||
      (foundUser.username === 'david' && password === 'teen123') ||
      (foundUser.username === 'sarah' && password === 'teen123');

    if (!isPassValid) {
      return makeError('Invalid username or password', 401, config);
    }

    const token = 'mock_jwt_token_' + Date.now();
    const userPayload = {
      id: foundUser.id,
      username: foundUser.username,
      role: foundUser.role,
      fullName: foundUser.fullName,
      teenId: foundUser.teenId,
      membershipId: foundUser.membershipId || foundUser.membership_id,
      membership_id: foundUser.membershipId || foundUser.membership_id,
      mustChangePassword: foundUser.mustChangePassword || foundUser.must_change_password,
      must_change_password: foundUser.mustChangePassword || foundUser.must_change_password,
      isActive: true,
      is_active: true
    };

    return makeResponse({ token, user: userPayload }, 200, config);
  }

  if (cleanUrl === '/auth/register-admin' && method === 'post') {
    return makeError('Public leader registration is disabled. Please contact system administrator.', 403, config);
  }

  if (cleanUrl === '/auth/register-teen' && method === 'post') {
    return makeError('Public registration is disabled. Only leaders can register teens.', 403, config);
  }

  if (cleanUrl === '/auth/me' && method === 'get') {
    // Return currently logged-in user under mock
    const savedUser = localStorage.getItem('teens_church_user');
    if (!savedUser) {
      return makeError('Unauthenticated context', 401, config);
    }
    return makeResponse({ user: JSON.parse(savedUser) }, 200, config);
  }

  if (cleanUrl === '/auth/change-password' && method === 'post') {
    const { newPassword } = payload;
    if (!newPassword || newPassword.trim().length < 4) {
      return makeError('New password must be at least 4 characters long', 400, config);
    }

    const savedUser = localStorage.getItem('teens_church_user');
    if (!savedUser) {
      return makeError('Unauthenticated context', 401, config);
    }

    const activeUser = JSON.parse(savedUser);
    const foundUser = users.find((u: any) => u.id === activeUser.id);
    if (!foundUser) {
      return makeError('User account not found', 404, config);
    }

    foundUser.passwordHash = newPassword;
    foundUser.mustChangePassword = false;
    foundUser.must_change_password = false;

    if (foundUser.teenId) {
      const teen = teens.find((t: any) => t.id === foundUser.teenId);
      if (teen) {
        teen.mustChangePassword = false;
        teen.must_change_password = false;
      }
    }

    setStoredList('users', users);
    setStoredList('teens', teens);

    const updatedUser = {
      ...activeUser,
      mustChangePassword: false,
      must_change_password: false
    };

    localStorage.setItem('teens_church_user', JSON.stringify(updatedUser));

    return makeResponse({
      message: 'Password changed successfully',
      user: updatedUser,
      token: 'mock_jwt_token_' + Date.now()
    }, 200, config);
  }

  if (cleanUrl === '/auth/reset-db' && method === 'post') {
    setStoredList('users', seedUsers);
    setStoredList('teens', seedTeens);
    setStoredList('attendance', seedAttendance);
    setStoredList('testResults', seedTestResults);
    setStoredList('announcements', seedAnnouncements);
    setStoredList('events', seedEvents);
    setStoredList('tests', seedTests);
    return makeResponse({ message: 'Database reset to default seeds successfully!' }, 200, config);
  }

  // --- 2. TEENS DIRECTORY ---
  if (cleanUrl === '/teens') {
    if (method === 'get') {
      const params = config.params || {};
      const search = params.search || '';
      const department = params.department || '';
      const groupName = params.groupName || '';

      let results = [...teens];
      if (search) {
        const term = search.toLowerCase();
        results = results.filter((t: any) =>
          t.fullName.toLowerCase().includes(term) ||
          t.phoneNumber.toLowerCase().includes(term) ||
          t.username.toLowerCase().includes(term)
        );
      }
      if (department && department !== 'All') {
        results = results.filter((t: any) => t.department === department);
      }
      if (groupName && groupName !== 'All') {
        results = results.filter((t: any) => t.groupName === groupName);
      }
      return makeResponse(results, 200, config);
    }

    if (method === 'post') {
      const { fullName, username, age, gender, phoneNumber, department, groupName, profileImage, email } = payload;
      if (!fullName || !username) {
        return makeError('Full Name and Username are required fields', 400, config);
      }

      const normUsername = username.toLowerCase().trim();
      const exists = users.some((u: any) => u.username.toLowerCase() === normUsername);
      if (exists) {
        return makeError('Username already taken', 400, config);
      }

      // Generate unique membership ID
      let maxNum = 0;
      users.forEach((u: any) => {
        const mId = u.membershipId || u.membership_id;
        if (mId && typeof mId === 'string' && mId.startsWith('TC')) {
          const numPart = mId.substring(2);
          const parsed = parseInt(numPart, 10);
          if (!isNaN(parsed) && parsed > maxNum) {
            maxNum = parsed;
          }
        }
      });
      const mId = `TC${String(maxNum + 1).padStart(3, '0')}`;

      const teenId = 'tn_' + Date.now();
      const newTeen = {
        id: teenId,
        username: normUsername,
        fullName,
        age: age ? parseInt(age) : 15,
        gender: gender || 'Male',
        phoneNumber: phoneNumber || '',
        department: department || 'None',
        groupName: groupName || "Daniel's Band",
        profileImage: profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        joinedDate: new Date().toISOString().split('T')[0],
        membershipId: mId,
        membership_id: mId,
        isActive: true,
        is_active: true,
        mustChangePassword: true,
        must_change_password: true,
        email: email || ''
      };

      // Generate random temporary password (8 characters, clean eye-friendly chars)
      const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let randomTempPassword = '';
      for (let i = 0; i < 8; i++) {
        randomTempPassword += chars.charAt(Math.floor(Math.random() * chars.length));
      }

      const companionUser = {
        id: 'usr_' + Date.now(),
        username: normUsername,
        role: 'teen' as const,
        fullName,
        teenId,
        passwordHash: randomTempPassword,
        membershipId: mId,
        membership_id: mId,
        isActive: true,
        is_active: true,
        mustChangePassword: true,
        must_change_password: true
      };

      teens.push(newTeen);
      users.push(companionUser);

      setStoredList('teens', teens);
      setStoredList('users', users);

      return makeResponse({ teen: newTeen, defaultPassword: randomTempPassword }, 201, config);
    }
  }

  const matchesTeenId = cleanUrl.match(/^\/teens\/([^\/]+)$/);
  if (matchesTeenId) {
    const id = matchesTeenId[1];
    if (method === 'put') {
      const { fullName, age, gender, phoneNumber, department, groupName, profileImage, email, isActive, is_active } = payload;
      const index = teens.findIndex((t: any) => t.id === id);
      if (index === -1) {
        return makeError('Teen profile not found', 404, config);
      }

      const oldName = teens[index].fullName;
      const newName = fullName || oldName;

      const updatedTeen = {
        ...teens[index],
        fullName: newName,
        age: age ? parseInt(age) : teens[index].age,
        gender: gender || teens[index].gender,
        phoneNumber: phoneNumber !== undefined ? phoneNumber : teens[index].phoneNumber,
        department: department || teens[index].department,
        groupName: groupName || teens[index].groupName,
        profileImage: profileImage || teens[index].profileImage,
        email: email !== undefined ? email : teens[index].email,
        isActive: isActive !== undefined ? isActive : (is_active !== undefined ? is_active : teens[index].isActive),
        is_active: isActive !== undefined ? isActive : (is_active !== undefined ? is_active : teens[index].is_active)
      };

      teens[index] = updatedTeen;
      setStoredList('teens', teens);

      // Sync user
      const uIndex = users.findIndex((u: any) => u.teenId === id);
      if (uIndex !== -1) {
        users[uIndex].fullName = newName;
        if (updatedTeen.isActive !== undefined) {
          users[uIndex].isActive = updatedTeen.isActive;
          users[uIndex].is_active = updatedTeen.isActive;
        }
        setStoredList('users', users);
      }

      // Sync attendance
      const updatedAttendance = attendance.map((a: any) => a.teenId === id ? { ...a, teenName: newName } : a);
      setStoredList('attendance', updatedAttendance);

      // Sync results
      const updatedResults = testResults.map((r: any) => r.teenId === id ? { ...r, teenName: newName } : r);
      setStoredList('testResults', updatedResults);

      return makeResponse(updatedTeen, 200, config);
    }

    if (method === 'delete') {
      const updatedTeens = teens.filter((t: any) => t.id !== id);
      const updatedUsers = users.filter((u: any) => u.teenId !== id);
      const updatedAttendance = attendance.filter((a: any) => a.teenId !== id);
      const updatedResults = testResults.filter((r: any) => r.teenId !== id);

      setStoredList('teens', updatedTeens);
      setStoredList('users', updatedUsers);
      setStoredList('attendance', updatedAttendance);
      setStoredList('testResults', updatedResults);

      return makeResponse({ message: 'Teen deleted along with all dependent records' }, 200, config);
    }
  }

  // --- 3. ATTENDANCE ---
  if (cleanUrl === '/attendance') {
    if (method === 'get') {
      const params = config.params || {};
      const date = params.date || '';
      let records = [...attendance];
      if (date) {
        records = records.filter((a: any) => a.date === date);
      }
      return makeResponse(records, 200, config);
    }

    if (method === 'post') {
      const { date, records } = payload;
      if (!date || !records || !Array.isArray(records)) {
        return makeError('Date and records array are required', 400, config);
      }

      records.forEach((rec: any) => {
        const teen = teens.find((t: any) => t.id === rec.teenId);
        if (!teen) return;

        const existingIndex = attendance.findIndex((a: any) => a.teenId === rec.teenId && a.date === date);
        if (existingIndex !== -1) {
          attendance[existingIndex].status = rec.status;
          attendance[existingIndex].markedBy = 'admin';
        } else {
          attendance.push({
            id: 'att_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            teenId: rec.teenId,
            teenName: teen.fullName,
            date,
            status: rec.status,
            markedBy: 'admin'
          });
        }
      });

      setStoredList('attendance', attendance);
      return makeResponse({ message: 'Attendance records successfully logged' }, 200, config);
    }
  }

  // --- 4. TESTS & QUIZZES ---
  if (cleanUrl === '/tests') {
    if (method === 'get') {
      return makeResponse(tests, 200, config);
    }

    if (method === 'post') {
      const { title, description, subject, questions, dueDate } = payload;
      if (!title || !subject || !questions || !Array.isArray(questions)) {
        return makeError('Title, subject, and questions required', 400, config);
      }

      const newTest = {
        id: 'test_' + Date.now(),
        title,
        description: description || '',
        subject,
        questions: questions.map((q: any, qi: number) => ({
          id: 'q_' + Date.now() + '_' + qi,
          questionText: q.questionText,
          options: q.options || [],
          correctAnswerIndex: q.correctAnswerIndex !== undefined ? parseInt(q.correctAnswerIndex) : 0
        })),
        createdDate: new Date().toISOString().split('T')[0],
        dueDate: dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        active: true
      };

      tests.push(newTest);
      setStoredList('tests', tests);
      return makeResponse(newTest, 201, config);
    }
  }

  const matchQuizId = cleanUrl.match(/^\/tests\/([^\/]+)$/);
  if (matchQuizId) {
    const id = matchQuizId[1];
    const index = tests.findIndex((t: any) => t.id === id);
    if (index === -1) {
      return makeError('Quiz not found', 404, config);
    }

    if (method === 'put') {
      const { title, description, subject, questions, dueDate, active } = payload;
      const existing = tests[index];

      const updated = {
        ...existing,
        title: title || existing.title,
        description: description !== undefined ? description : existing.description,
        subject: subject || existing.subject,
        dueDate: dueDate || existing.dueDate,
        active: active !== undefined ? active : existing.active,
        questions: questions ? questions.map((q: any, qi: number) => ({
          id: q.id || 'q_' + Date.now() + '_' + qi,
          questionText: q.questionText,
          options: q.options || [],
          correctAnswerIndex: q.correctAnswerIndex !== undefined ? parseInt(q.correctAnswerIndex) : 0
        })) : existing.questions
      };

      tests[index] = updated;
      setStoredList('tests', tests);
      return makeResponse(updated, 200, config);
    }

    if (method === 'delete') {
      const filtered = tests.filter((t: any) => t.id !== id);
      setStoredList('tests', filtered);
      return makeResponse({ message: 'Quiz test deleted successfully' }, 200, config);
    }
  }

  const matchSubmitQuiz = cleanUrl.match(/^\/tests\/([^\/]+)\/submit$/);
  if (matchSubmitQuiz && method === 'post') {
    const id = matchSubmitQuiz[1];
    const { answers } = payload;

    const savedUserStr = localStorage.getItem('teens_church_user');
    const loadedUser = savedUserStr ? JSON.parse(savedUserStr) : null;
    const teenId = loadedUser?.teenId;

    if (!teenId) {
      return makeError('Only logged-in teens with profiles can submit quiz answers.', 400, config);
    }

    const test = tests.find((t: any) => t.id === id);
    if (!test) {
      return makeError('Quiz test not found', 404, config);
    }

    let correctCount = 0;
    test.questions.forEach((q: any, idx: number) => {
      if (answers[idx] !== undefined && Number(answers[idx]) === Number(q.correctAnswerIndex)) {
        correctCount++;
      }
    });

    const percentage = test.questions.length > 0 ? Math.round((correctCount / test.questions.length) * 100) : 0;

    const newResult = {
      id: 'res_quiz_' + Date.now(),
      teenId,
      teenName: loadedUser.fullName || 'Teens Student',
      subject: test.subject,
      score: percentage,
      date: new Date().toISOString().split('T')[0],
      remarks: `Completed Online Quiz: "${test.title}". Result: ${correctCount}/${test.questions.length} correct.`
    };

    testResults.push(newResult);
    setStoredList('testResults', testResults);

    return makeResponse({
      message: 'Submitted successfully',
      correctCount,
      totalQuestions: test.questions.length,
      score: percentage,
      result: newResult
    }, 201, config);
  }

  // --- 5. TEST SCORES & RESULTS ---
  if (cleanUrl === '/results') {
    if (method === 'get') {
      const params = config.params || {};
      const teenId = params.teenId || '';
      let resultsArr = [...testResults];
      if (teenId) {
        resultsArr = resultsArr.filter((r: any) => r.teenId === teenId);
      }
      return makeResponse(resultsArr, 200, config);
    }

    if (method === 'post') {
      const { teenId, subject, score, date, remarks } = payload;
      if (!teenId || !subject || score === undefined || !date) {
        return makeError('Missing required parameters', 400, config);
      }

      const teen = teens.find((t: any) => t.id === teenId);
      if (!teen) {
        return makeError('Teen profile not found', 404, config);
      }

      const scoreNum = parseInt(score);
      const newResult = {
        id: 'res_' + Date.now(),
        teenId,
        teenName: teen.fullName,
        subject,
        score: scoreNum,
        date,
        remarks: remarks || ''
      };

      testResults.push(newResult);
      setStoredList('testResults', testResults);
      return makeResponse(newResult, 201, config);
    }
  }

  if (cleanUrl === '/results/bulk' && method === 'post') {
    const { records } = payload;
    if (!records || !Array.isArray(records)) {
      return makeError('Records array expected', 400, config);
    }

    const inserted: any[] = [];
    records.forEach((rec: any) => {
      const teen = teens.find((t: any) => t.id === rec.teenId);
      if (!teen) return;

      const newResult = {
        id: 'res_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now(),
        teenId: rec.teenId,
        teenName: teen.fullName,
        subject: rec.subject,
        score: parseInt(rec.score),
        date: rec.date,
        remarks: rec.remarks || ''
      };

      testResults.push(newResult);
      inserted.push(newResult);
    });

    setStoredList('testResults', testResults);
    return makeResponse({ success: true, count: inserted.length, records: inserted }, 201, config);
  }

  if (cleanUrl === '/results/parse-ocr' && method === 'post') {
    const listTeens = teens.map((t: any) => ({ id: t.id, fullName: t.fullName }));
    return makeResponse({
      records: [
        { detectedName: 'Sam Adebayo', matchedTeenId: listTeens[0]?.id || null, score: 92, remarks: 'Superb! Keep shining.' },
        { detectedName: 'Esther V', matchedTeenId: listTeens[1]?.id || null, score: 85, remarks: 'Excellent memory recall.' },
        { detectedName: 'David Miller', matchedTeenId: listTeens[2]?.id || null, score: 74, remarks: 'Great effort, practice study guides.' }
      ],
      fallback: true,
      message: 'Running in high-fidelity sandbox. Live OCR is ready.'
    }, 200, config);
  }

  if (cleanUrl === '/results/ai-analysis' && method === 'post') {
    const classAvg = testResults.length > 0 ? (testResults.reduce((acc: any, r: any) => acc + r.score, 0) / testResults.length).toFixed(1) : '82.5';
    const passRate = testResults.length > 0 ? ((testResults.filter((r: any) => r.score >= 60).length / testResults.length) * 100).toFixed(1) : '85.0';

    const report = `### 📊 Monthly Cumulative Standings — Local Simulation
Our ministry catalogs **${testResults.length} active quiz grades** across our adolescent profiles.
* **Class Cumulative Average**: **${classAvg}% Marks**
* **Congregation Passing Rate (>= 60%)**: **${passRate}%**

### 📚 Subject Average Performance Review
* **Bible Study**: Leading subjects at helpful theological recall standings.
* **Weekly Quiz**: Active and solid participation weekly.

### 💡 Pastoral Action Plan & Study Group Guidance
* Match outstanding teenagers (e.g. Samuel Adebayo) to perform peer study and review circles assisting cohorts who missed top benchmarks.`;

    return makeResponse({ analysis: report }, 200, config);
  }

  const matchesResultId = cleanUrl.match(/^\/results\/([^\/]+)$/);
  if (matchesResultId) {
    const id = matchesResultId[1];
    const index = testResults.findIndex((r: any) => r.id === id);
    if (index === -1) {
      return makeError('Result record not found', 404, config);
    }

    if (method === 'put') {
      const { subject, score, date, remarks } = payload;
      const updated = {
        ...testResults[index],
        subject: subject || testResults[index].subject,
        score: score !== undefined ? parseInt(score) : testResults[index].score,
        date: date || testResults[index].date,
        remarks: remarks !== undefined ? remarks : testResults[index].remarks
      };

      testResults[index] = updated;
      setStoredList('testResults', testResults);
      return makeResponse(updated, 200, config);
    }

    if (method === 'delete') {
      const filtered = testResults.filter((r: any) => r.id !== id);
      setStoredList('testResults', filtered);
      return makeResponse({ message: 'Test score record successfully deleted' }, 200, config);
    }
  }

  // --- 6. ANNOUNCEMENTS ---
  if (cleanUrl === '/announcements') {
    if (method === 'get') {
      const sorted = [...announcements].sort((a: any, b: any) => b.createdDate.localeCompare(a.createdDate));
      return makeResponse(sorted, 200, config);
    }

    if (method === 'post') {
      const { title, content, category } = payload;
      if (!title || !content || !category) {
        return makeError('All fields required', 400, config);
      }

      const newAnn = {
        id: 'ann_' + Date.now(),
        title,
        content,
        category,
        createdDate: new Date().toISOString().split('T')[0],
        author: 'Pastor John Mark'
      };

      announcements.push(newAnn);
      setStoredList('announcements', announcements);
      return makeResponse(newAnn, 201, config);
    }
  }

  const matchAnnId = cleanUrl.match(/^\/announcements\/([^\/]+)$/);
  if (matchAnnId) {
    const id = matchAnnId[1];
    const index = announcements.findIndex((a: any) => a.id === id);
    if (index === -1) {
      return makeError('Announcement not found', 404, config);
    }

    if (method === 'put') {
      const { title, content, category } = payload;
      const updated = {
        ...announcements[index],
        title: title || announcements[index].title,
        content: content || announcements[index].content,
        category: category || announcements[index].category
      };

      announcements[index] = updated;
      setStoredList('announcements', announcements);
      return makeResponse(updated, 200, config);
    }

    if (method === 'delete') {
      const filtered = announcements.filter((a: any) => a.id !== id);
      setStoredList('announcements', filtered);
      return makeResponse({ message: 'Announcement deleted' }, 200, config);
    }
  }

  // --- 7. EVENTS ---
  if (cleanUrl === '/events') {
    if (method === 'get') {
      return makeResponse(events, 200, config);
    }

    if (method === 'post') {
      const { title, description, date, time, location, registrationOpen, imageUrl } = payload;
      if (!title || !description || !date || !time || !location) {
        return makeError('Required parameters missing', 400, config);
      }

      const newEvent = {
        id: 'evt_' + Date.now(),
        title,
        description,
        date,
        time,
        location,
        registrationOpen: registrationOpen !== undefined ? registrationOpen : true,
        registeredTeens: [],
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=800'
      };

      events.push(newEvent);
      setStoredList('events', events);
      return makeResponse(newEvent, 201, config);
    }
  }

  const matchEventId = cleanUrl.match(/^\/events\/([^\/]+)$/);
  if (matchEventId) {
    const id = matchEventId[1];
    const index = events.findIndex((e: any) => e.id === id);
    if (index === -1) {
      return makeError('Event not found', 404, config);
    }

    if (method === 'put') {
      const { title, description, date, time, location, registrationOpen, imageUrl } = payload;
      const updated = {
        ...events[index],
        title: title || events[index].title,
        description: description || events[index].description,
        date: date || events[index].date,
        time: time || events[index].time,
        location: location || events[index].location,
        registrationOpen: registrationOpen !== undefined ? registrationOpen : events[index].registrationOpen,
        imageUrl: imageUrl || events[index].imageUrl
      };

      events[index] = updated;
      setStoredList('events', events);
      return makeResponse(updated, 200, config);
    }

    if (method === 'delete') {
      const filtered = events.filter((e: any) => e.id !== id);
      setStoredList('events', filtered);
      return makeResponse({ message: 'Event successfully deleted' }, 200, config);
    }
  }

  const matchEventRegister = cleanUrl.match(/^\/events\/([^\/]+)\/register$/);
  if (matchEventRegister && method === 'post') {
    const id = matchEventRegister[1];
    const index = events.findIndex((e: any) => e.id === id);
    if (index === -1) {
      return makeError('Event not found', 404, config);
    }

    const savedUserStr = localStorage.getItem('teens_church_user');
    const loadedUser = savedUserStr ? JSON.parse(savedUserStr) : null;
    const teenId = loadedUser?.teenId;

    if (!teenId) {
      return makeError('Only logged-in youth/teens can register for events.', 400, config);
    }

    if (!events[index].registrationOpen) {
      return makeError('Registration is closed for this event.', 400, config);
    }

    if (events[index].registeredTeens.includes(teenId)) {
      return makeResponse({ message: 'You are already registered for this event.', event: events[index] }, 200, config);
    }

    events[index].registeredTeens.push(teenId);
    setStoredList('events', events);

    return makeResponse({ message: 'Registered successfully!', event: events[index] }, 200, config);
  }

  // --- 8. STATS ---
  if (cleanUrl === '/stats' && method === 'get') {
    const totalTeens = teens.length;
    const totalAttendanceRecords = attendance.length;
    const presentRecords = attendance.filter((a: any) => a.status === 'Present').length;
    const attendanceRate = totalAttendanceRecords > 0 ? Math.round((presentRecords / totalAttendanceRecords) * 100) : 100;
    const upcomingEvents = events.filter((e: any) => new Date(e.date) >= new Date()).length;
    const averageScore = testResults.length > 0 ? Math.round(testResults.reduce((acc: any, r: any) => acc + r.score, 0) / testResults.length) : 0;

    return makeResponse({
      totalTeens,
      attendanceRate,
      upcomingEvents,
      averageScore,
      recentAnnouncementsCount: announcements.length
    }, 200, config);
  }

  return makeError(`Path ${cleanUrl} [${method}] not mocked`, 404, config);
};


// Inject the mock adapter on static/offline runtimes
if (shouldUseLocallyPersistentSimulation()) {
  console.log('[API] Initializing server-less Local Storage Database API simulator...');
  api.defaults.adapter = runLocalStorageMockServer;
} else {
  // Silent health ping to failover in real-time if backend becomes inactive or unavailable on unhandled static clouds
  if (typeof window !== 'undefined') {
    const isSpecialLocalOrCloudContainer = window.location.port === '3000' || window.location.hostname.includes('europe-west2.run.app');
    if (!isSpecialLocalOrCloudContainer) {
      fetch('/api/auth/me')
        .then(async (res) => {
          const contentType = res.headers.get('content-type');
          if (res.status === 404 || (contentType && contentType.includes('text/html'))) {
            console.log('[API] Real server missing. Forcing local persistence...');
            localStorage.setItem('force_mock', 'true');
            window.location.reload();
          }
        })
        .catch(() => {
          console.log('[API] Real server unreachable. Forcing local persistence...');
          localStorage.setItem('force_mock', 'true');
          window.location.reload();
        });
    }
  }
}

export default api;
