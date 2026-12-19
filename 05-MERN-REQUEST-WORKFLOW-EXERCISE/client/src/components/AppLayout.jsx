import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => {
    await logout();
    navigate('/login', { replace: true, state: { successMessage: 'Logged out successfully.' } });
  };
  return <div className="app-shell">
    <header className="topbar"><Link className="brand" to="/"><span className="brand-mark">MW</span><span>Meridian <span className="muted">/ WORKFLOW</span></span></Link>
      <nav className="top-nav" aria-label="Main navigation">{user && <><NavLink className={({isActive}) => isActive ? 'active' : ''} to="/dashboard">Overview</NavLink><NavLink className={({isActive}) => isActive ? 'active' : ''} to="/requests">Requests</NavLink><span className="nav-user">{user.name}<button onClick={signOut}>Log out</button></span></>}</nav>
    </header>
    <main className="content"><Outlet /></main>
  </div>;
}
