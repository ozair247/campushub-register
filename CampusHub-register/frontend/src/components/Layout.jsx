import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { MenuIcon, XIcon, UserIcon, LogOutIcon } from 'lucide-react';

const Layout = ({ children, token, user, onLogout }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const getInitials = (email) => {
    if (!email) return 'U';
    return email.split('@')[0].slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Sticky Navbar */}
      <nav className="sticky top-0 z-50 glass border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-3 group">
                <div className="w-9 h-9 bg-gradient-to-br from-primary to-secondary-600 rounded-xl flex items-center justify-center shadow-card group-hover:shadow-card-md transition-all">
                  <span className="text-white font-bold text-lg">C</span>
                </div>
                <span className="text-xl font-bold text-neutral-900 tracking-tight">CampusHub</span>
              </Link>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {token ? (
                <>
                  <Link
                    to="/"
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                      isActive('/') 
                        ? 'bg-primary-100 text-primary-700' 
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                    }`}
                  >
                    Events
                  </Link>
                  <Link
                    to="/my-events"
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                      isActive('/my-events') 
                        ? 'bg-primary-100 text-primary-700' 
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                    }`}
                  >
                    My Events
                  </Link>
                  <div className="h-6 w-px bg-neutral-200 mx-2"></div>
                  
                  {/* User Avatar */}
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-secondary to-secondary-600 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-card">
                      {getInitials(user?.email)}
                    </div>
                    <div className="hidden lg:block">
                      <p className="text-sm font-medium text-neutral-900">{user?.name || 'User'}</p>
                      <p className="text-xs text-neutral-500">{user?.email}</p>
                    </div>
                  </div>
                  
                  <button
                    onClick={onLogout}
                    className="ml-2 p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-all"
                    aria-label="Logout"
                  >
                    <LogOutIcon className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="bg-primary hover:bg-primary-600 text-white px-5 py-2 rounded-lg font-medium text-sm transition-all shadow-card hover:shadow-card-md"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-all"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <XIcon className="w-6 h-6" />
                ) : (
                  <MenuIcon className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200 bg-white">
            <div className="px-4 py-4 space-y-2">
              {token ? (
                <>
                  <Link
                    to="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-4 py-3 rounded-lg font-medium text-sm transition-all ${
                      isActive('/') 
                        ? 'bg-primary-100 text-primary-700' 
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                    }`}
                  >
                    Events
                  </Link>
                  <Link
                    to="/my-events"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-4 py-3 rounded-lg font-medium text-sm transition-all ${
                      isActive('/my-events') 
                        ? 'bg-primary-100 text-primary-700' 
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                    }`}
                  >
                    My Events
                  </Link>
                  <div className="border-t border-neutral-200 pt-4 mt-4">
                    <div className="flex items-center space-x-3 px-4 py-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-secondary to-secondary-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {getInitials(user?.email)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-neutral-900">{user?.name || 'User'}</p>
                        <p className="text-xs text-neutral-500">{user?.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full mt-3 flex items-center justify-center space-x-2 px-4 py-3 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-all"
                    >
                      <LogOutIcon className="w-5 h-5" />
                      <span className="font-medium text-sm">Logout</span>
                    </button>
                  </div>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full bg-primary hover:bg-primary-600 text-white px-4 py-3 rounded-lg font-medium text-sm transition-all text-center"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-sm text-neutral-500">
              © 2026 CampusHub. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
