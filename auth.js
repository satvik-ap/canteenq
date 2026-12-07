/**
 * CanteenQ Demo Authentication Module (Client-Side Prototype Only)
 * NOTE: LocalStorage authentication is for academic/demo use only and is NOT
 * production-secure. Keep this module separate to swap in a real backend API.
 */
const CanteenAuth = (() => {
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function getCurrentUser() {
    return CanteenStorage.getSession();
  }

  function login(email, password, expectedRole = null) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid college email address.' };
    }
    if (!cleanPassword) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const users = CanteenStorage.getUsers();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!user || user.password !== cleanPassword) {
      return { ok: false, error: 'Invalid college email or password.' };
    }
    if (expectedRole && user.role !== expectedRole) {
      return {
        ok: false,
        error: expectedRole === 'staff'
          ? 'This login is restricted to Kitchen Staff accounts.'
          : 'Please use the Kitchen Staff tab to sign in with a staff account.',
      };
    }

    CanteenStorage.saveSession(user);
    return { ok: true, user: CanteenStorage.getSession() };
  }

  function registerStudent({ name, email, rollNumber, password }) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanRoll = String(rollNumber || '').trim().toUpperCase();
    const cleanPassword = String(password || '');

    if (cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid college email address.' };
    }
    if (cleanRoll.length < 3) {
      return { ok: false, error: 'Please enter your student roll number.' };
    }
    if (cleanPassword.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }

    const users = CanteenStorage.getUsers();
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this college email already exists.' };
    }

    const newUser = {
      id: `stu-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      rollNumber: cleanRoll,
      password: cleanPassword,
      role: 'student',
      isDemo: false,
    };

    users.push(newUser);
    CanteenStorage.saveUsers(users);
    CanteenStorage.saveSession(newUser);
    return { ok: true, user: CanteenStorage.getSession() };
  }

  function logout() {
    CanteenStorage.saveSession(null);
  }

  function getInitials(name) {
    const parts = String(name || 'Guest').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  return {
    getCurrentUser,
    login,
    registerStudent,
    logout,
    getInitials,
  };
})();
