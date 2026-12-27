// DashboardHeader.tsx
import { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  Zap, 
  Globe, 
  Menu,
  X,
  LogOut,
  User,
  Sparkles
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

interface DashboardHeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
}

export default function DashboardHeader({ sidebarOpen, setSidebarOpen }: DashboardHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fullName, setFullName] = useState(localStorage.getItem('fullName') || '');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleStorage = () => {
      setFullName(localStorage.getItem('fullName') || '');
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('fullName');
    localStorage.removeItem('email');
    localStorage.removeItem('roles');
    navigate('/');
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Sidebar */}
      <aside className={`hidden lg:block bg-white border-r border-gray-200 fixed left-0 top-0 h-screen z-50 transition-transform duration-300 w-64 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 h-full flex flex-col">
          <Link to="/home" className="flex items-center gap-2 mb-12">
            <div className="w-10 h-10 bg-blue-900 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Tellix</span>
          </Link>

          <nav className="flex-1 space-y-2">
            <Link to="/build-cv" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${isActive('/build-cv') ? 'bg-blue-50 text-blue-900' : 'text-gray-700 hover:bg-gray-50'}`}>
              <FileText className={`w-5 h-5 ${isActive('/build-cv') ? 'text-blue-600' : 'text-blue-600'}`} />
              <span className="font-medium">CV Builder</span>
            </Link>
            <Link to="/portfolio-generation" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${isActive('/portfolio-generation') || isActive('/portfolio-templates') ? 'bg-purple-50 text-purple-900' : 'text-gray-700 hover:bg-gray-50'}`}>
              <Globe className={`w-5 h-5 ${isActive('/portfolio-generation') || isActive('/portfolio-templates') ? 'text-purple-600' : 'text-purple-600'}`} />
              <span className="font-medium">Portfolio Builder</span>
            </Link>
            <Link to="/cv-scoring" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${isActive('/cv-scoring') ? 'bg-teal-50 text-teal-900' : 'text-gray-700 hover:bg-gray-50'}`}>
              <Upload className={`w-5 h-5 ${isActive('/cv-scoring') ? 'text-teal-600' : 'text-teal-600'}`} />
              <span className="font-medium">ATS Scoring & Analysis</span>
            </Link>
            <Link to="/cv-optimization" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${isActive('/cv-optimization') ? 'bg-yellow-50 text-yellow-900' : 'text-gray-700 hover:bg-gray-50'}`}>
              <Zap className={`w-5 h-5 ${isActive('/cv-optimization') ? 'text-yellow-600' : 'text-yellow-600'}`} />
              <span className="font-medium">CV Optimization</span>
            </Link>
          </nav>

          <div className="pt-6 border-t border-gray-200">
            <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-all w-full">
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

{/* Header */}
      <header 
        className={`fixed top-0 right-0 z-40 transition-all duration-300 border-b border-gray-200 h-16 ${
          scrolled ? 'bg-white shadow-sm' : 'bg-white'
        } ${
          sidebarOpen ? 'w-full lg:w-[calc(100%-16rem)]' : 'w-full'
        }`}
      >
        <nav className="px-6 h-full flex flex-col justify-center">
          <div className="flex items-center justify-between">
            
            <div className="flex items-center gap-8">
              
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="hidden lg:block p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Menu className="w-6 h-6 text-gray-700" />
                </button>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6 text-gray-700" /> : <Menu className="w-6 h-6 text-gray-700" />}
                </button>
                
                <Link to="/home" className={`flex items-center gap-2 ${sidebarOpen ? 'lg:hidden' : ''}`}>
                  <div className="w-8 h-8 bg-blue-900 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-lg font-bold text-gray-900">Tellix</span>
                </Link>
              </div>

              <div className="hidden lg:flex items-center gap-8">
                <Link to="/home" className={`transition-colors font-medium ${isActive('/home') && !isActive('/build-cv') && !isActive('/portfolio') && !isActive('/cv-scoring') && !isActive('/cv-optimization') ? 'text-blue-900' : 'text-gray-600 hover:text-gray-900'}`}>Dashboard</Link>
                <Link to="/build-cv" className={`transition-colors font-medium ${isActive('/build-cv') ? 'text-blue-900' : 'text-gray-600 hover:text-gray-900'}`}>CV Builder</Link>
                <Link to="/cv-scoring" className={`transition-colors font-medium ${isActive('/cv-scoring') ? 'text-blue-900' : 'text-gray-600 hover:text-gray-900'}`}>ATS Scoring</Link>
                <Link to="/portfolio-generation" className={`transition-colors font-medium ${isActive('/portfolio-generation') || isActive('/portfolio-templates') ? 'text-blue-900' : 'text-gray-600 hover:text-gray-900'}`}>Portfolio</Link>
                <Link to="/profile" className={`transition-colors font-medium ${isActive('/profile') ? 'text-blue-900' : 'text-gray-600 hover:text-gray-900'}`}>Profile</Link>
              </div>

            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 text-gray-700">
                <User className="w-5 h-5" />
                <span className="font-medium">Welcome, {fullName}!</span>
              </div>
              <button onClick={handleLogout} className="flex items-center gap-2 text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors">
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline font-medium">Logout</span>
              </button>
            </div>

          </div>
        </nav>
      </header>
    </>
  );
}