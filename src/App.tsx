import { Outlet } from 'react-router-dom';
import Navbar from './componentes/Navbar';

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pb-16">
        <Outlet />
      </main>
    </div>
  );
}
