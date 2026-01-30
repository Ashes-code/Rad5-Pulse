import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import StudentSession from './pages/StudentSession';
import TutorDashboard from './pages/TutorDashboard';
import { UserRole, UserProfile } from './types';
import { MOCK_SESSIONS } from './constants';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('pulse_user_profile');
    return saved ? JSON.parse(saved) : null;
  });
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
           (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  const handleLogout = () => {
    localStorage.removeItem('pulse_user_profile');
    setUser(null);
  };

  const handleJoin = (name: string, role: UserRole) => {
    const newUser: UserProfile = {
      uid: `user_${Math.random().toString(36).substr(2, 9)}`,
      name: name || (role === UserRole.STUDENT ? "Guest Learner" : "Guest Tutor"),
      email: "guest@rad5.pulse",
      role,
      avatar: `https://picsum.photos/seed/${Math.random()}/100`,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('pulse_user_profile', JSON.stringify(newUser));
    setUser(newUser);
  };

  const currentSession = MOCK_SESSIONS[0];

  return (
    <Layout 
      user={user} 
      isDark={isDark} 
      toggleTheme={toggleTheme} 
      onLogout={handleLogout}
    >
      {!user ? (
        <LandingPage onJoin={handleJoin} />
      ) : user.role === UserRole.STUDENT ? (
        <StudentSession session={currentSession} user={user} onHome={handleLogout} />
      ) : (
        <TutorDashboard session={currentSession} user={user} />
      )}
    </Layout>
  );
};

export default App;