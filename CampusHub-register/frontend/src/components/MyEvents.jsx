import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarIcon, ClockIcon, MapPinIcon, QrCodeIcon, XIcon, ZoomInIcon, TicketIcon } from 'lucide-react';

const MyEvents = ({ token }) => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedQR, setSelectedQR] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchRegistrations();
  }, [token, navigate]);

  const fetchRegistrations = async () => {
    try {
      const response = await fetch('/api/students/me/registrations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          navigate('/login');
          return;
        }
        throw new Error('Failed to fetch registrations');
      }

      const data = await response.json();
      setRegistrations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="bg-white rounded-2xl shadow-card-md p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="h-7 bg-neutral-200 rounded-lg w-3/4 mb-2"></div>
                <div className="h-4 bg-neutral-200 rounded-lg w-1/2"></div>
              </div>
              <div className="h-6 w-16 bg-neutral-200 rounded-full"></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[1, 2, 3, 4].map((j) => (
                <div key={j} className="h-16 bg-neutral-100 rounded-xl"></div>
              ))}
            </div>
            <div className="h-32 bg-neutral-100 rounded-xl"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-16 h-16 bg-danger/10 rounded-2xl flex items-center justify-center mb-4">
          <span className="text-3xl">⚠️</span>
        </div>
        <p className="text-neutral-600 mb-4">{error}</p>
        <button onClick={fetchRegistrations} className="text-primary-600 hover:text-primary-700 font-medium text-sm">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-3 tracking-tight">My Tickets</h1>
        <p className="text-neutral-600 text-lg">View your event tickets and QR codes</p>
      </div>
      
      {registrations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-card-md border border-neutral-200">
          <div className="w-20 h-20 bg-neutral-100 rounded-2xl flex items-center justify-center mb-6">
            <TicketIcon className="w-10 h-10 text-neutral-400" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 mb-2">No tickets yet</h3>
          <p className="text-neutral-600 text-center max-w-sm mb-6">You haven't registered for any events. Browse upcoming events to get started.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-primary hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium text-sm transition-all shadow-card hover:shadow-card-md"
          >
            Browse Events
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {registrations.map((registration, index) => (
            <motion.div
              key={registration.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              className="bg-white rounded-2xl shadow-card-md hover:shadow-card-lg transition-all duration-300 overflow-hidden border border-neutral-200"
            >
              {/* Ticket Header with Perforated Effect */}
              <div className="relative">
                <div className="bg-gradient-to-r from-primary to-secondary-600 h-1.5"></div>
                <div className="absolute top-0 left-0 w-4 h-4 bg-neutral-50 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute top-0 right-0 w-4 h-4 bg-neutral-50 rounded-full translate-x-1/2 -translate-y-1/2"></div>
              </div>
              
              <div className="p-6 md:p-8">
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                  {/* Event Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex-1">
                        <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-secondary-100 text-secondary-700 mb-3">
                          <TicketIcon className="w-3 h-3 mr-1.5" />
                          Ticket
                        </div>
                        <h3 className="text-xl md:text-2xl font-semibold text-neutral-900 mb-1">
                          {registration.event.title}
                        </h3>
                        <p className="text-sm text-neutral-500">{registration.event.society}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-neutral-50 rounded-xl p-4">
                        <div className="flex items-center text-neutral-600 mb-1">
                          <CalendarIcon className="w-4 h-4 mr-2 text-neutral-400" />
                          <span className="text-xs text-neutral-400">Date</span>
                        </div>
                        <p className="font-medium text-sm text-neutral-900">{new Date(registration.event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                      </div>
                      <div className="bg-neutral-50 rounded-xl p-4">
                        <div className="flex items-center text-neutral-600 mb-1">
                          <ClockIcon className="w-4 h-4 mr-2 text-neutral-400" />
                          <span className="text-xs text-neutral-400">Time</span>
                        </div>
                        <p className="font-medium text-sm text-neutral-900">{new Date(registration.event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <div className="bg-neutral-50 rounded-xl p-4">
                        <div className="flex items-center text-neutral-600 mb-1">
                          <MapPinIcon className="w-4 h-4 mr-2 text-neutral-400" />
                          <span className="text-xs text-neutral-400">Location</span>
                        </div>
                        <p className="font-medium text-sm text-neutral-900 truncate">{registration.event.location}</p>
                      </div>
                      <div className="bg-neutral-50 rounded-xl p-4">
                        <div className="flex items-center text-neutral-600 mb-1">
                          <QrCodeIcon className="w-4 h-4 mr-2 text-neutral-400" />
                          <span className="text-xs text-neutral-400">Registered</span>
                        </div>
                        <p className="font-medium text-sm text-neutral-900">{new Date(registration.registrationDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                      </div>
                    </div>
                  </div>

                  {/* QR Code Section */}
                  <div className="flex flex-col items-center justify-center bg-gradient-to-br from-neutral-50 to-neutral-100 p-6 rounded-2xl border border-neutral-200 lg:min-w-[200px]">
                    <p className="text-xs font-medium text-neutral-600 mb-4 text-center">
                      Scan at check-in
                    </p>
                    <div className="bg-white p-4 rounded-xl shadow-sm border-2 border-neutral-200 relative group">
                      <img
                        src={registration.qrCodeImageUrl}
                        alt="QR Code"
                        className="w-36 h-36 object-contain"
                      />
                      <button
                        onClick={() => setSelectedQR(registration.qrCodeImageUrl)}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl"
                        aria-label="Zoom QR code"
                      >
                        <ZoomInIcon className="w-6 h-6 text-white" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-400 mt-3 font-mono">
                      #{registration.id.slice(0, 8)}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Ticket Footer with Perforated Effect */}
              <div className="relative">
                <div className="border-t border-dashed border-neutral-200"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 bg-neutral-50 rounded-full -translate-x-1/2 translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-neutral-50 rounded-full translate-x-1/2 translate-y-1/2"></div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* QR Code Modal */}
      <AnimatePresence>
        {selectedQR && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedQR(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-neutral-900">Event QR Code</h3>
                <button
                  onClick={() => setSelectedQR(null)}
                  className="p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-lg transition-all"
                  aria-label="Close"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
              <div className="flex justify-center mb-6">
                <div className="bg-white p-6 rounded-2xl shadow-inner border border-neutral-200">
                  <img
                    src={selectedQR}
                    alt="QR Code"
                    className="w-64 h-64 object-contain"
                  />
                </div>
              </div>
              <p className="text-center text-sm text-neutral-600">
                Show this QR code at the event check-in
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyEvents;
