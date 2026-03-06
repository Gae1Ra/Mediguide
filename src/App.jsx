// src/App.jsx
import { useAuth } from './utils/useAuth';
import './App.css';
import Header   from './components/header';
import UserInfo from './pages/userinfo';
import CTA      from './components/CTA';
import MedCheck from './components/medinfo';
import Analize  from './components/analize';
import HealthPlan from './components/healthplan';
import Footer   from './components/footer';

function App() {
  const { user, login, logout } = useAuth();

  if (!user) {
    return <UserInfo onAuthSuccess={login} />;
  }

  return (
    <div className='Background'>
      <Header username={user.username} onLogout={logout} />
      <CTA />
      <MedCheck userId={user.userId} token={user.token} />
      <Analize />
      <HealthPlan userId={user.userId} token={user.token} />
      <Footer />
    </div>
  );
}


export default App;