import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { CalendarIcon, ClockIcon, MapPinIcon, UsersIcon, BriefcaseIcon, CodeIcon, TrophyIcon, SparklesIcon } from 'lucide-react';

const EventFeed = ({ token }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [registeredEvents, setRegisteredEvents] = useState(new Set());
  const [registeringId, setRegisteringId] = useState(null);

  useEffect(() => {
    fetchEvents();
    if (token) {
      fetchRegistrations();
    }
  }, [token]);

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events');
      if (!response.ok) throw new Error('Failed to fetch events');
      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async () => {
    try {
      const response = await fetch('/api/students/me/registrations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        const registeredIds = new Set(data.map(r => r.eventId));
        setRegisteredEvents(registeredIds);
      }
    } catch (err) {
      console.error('Failed to fetch registrations:', err);
    }
  };

  const handleRegister = async (eventId) => {
    if (!token) {
      toast.error('Please login to register for events');
      return;
    }

    setRegisteringId(eventId);

    try {
      const response = await fetch(`/api/events/${eventId}/register`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || 'Registration failed');
        return;
      }

      setRegisteredEvents(prev => new Set([...prev, eventId]));
      setEvents(prev => prev.map(event => 
        event.id === eventId 
          ? { ...event, availableSpots: event.availableSpots - 1 }
          : event
      ));

      toast.success('Registered successfully! QR code is in My Events.');
    } catch (err) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setRegisteringId(null);
    }
  };

  const getCategory = (title, society) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('career') || lowerTitle.includes('fair') || lowerTitle.includes('job')) {
      return { name: 'Career', icon: BriefcaseIcon, color: 'bg-blue-100 text-blue-700' };
    }
    if (lowerTitle.includes('workshop') || lowerTitle.includes('ai') || lowerTitle.includes('code') || lowerTitle.includes('programming')) {
      return { name: 'Workshop', icon: CodeIcon, color: 'bg-purple-100 text-purple-700' };
    }
    if (lowerTitle.includes('competition') || lowerTitle.includes('pitch') || lowerTitle.includes('hackathon')) {
      return { name: 'Competition', icon: TrophyIcon, color: 'bg-amber-100 text-amber-700' };
    }
    return { name: 'Event', icon: SparklesIcon, color: 'bg-neutral-100 text-neutral-700' };
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-2xl shadow-card-md p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="h-6 bg-neutral-200 rounded-lg w-3/4 mb-2"></div>
                <div className="h-4 bg-neutral-200 rounded-lg w-1/2"></div>
              </div>
              <div className="h-6 w-16 bg-neutral-200 rounded-full"></div>
            </div>
            <div className="space-y-3 mb-6">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-neutral-200 rounded mr-3"></div>
                <div className="h-4 bg-neutral-200 rounded flex-1"></div>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-neutral-200 rounded mr-3"></div>
                <div className="h-4 bg-neutral-200 rounded flex-1"></div>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-neutral-200 rounded mr-3"></div>
                <div className="h-4 bg-neutral-200 rounded flex-1"></div>
              </div>
            </div>
            <div className="h-10 bg-neutral-200 rounded-xl"></div>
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
        <button onClick={fetchEvents} className="text-primary-600 hover:text-primary-700 font-medium text-sm">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-3 tracking-tight">Upcoming Events</h1>
        <p className="text-neutral-600 text-lg">Discover and register for exciting campus events</p>
      </div>
      
      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-card-md border border-neutral-200">
          <div className="w-20 h-20 bg-neutral-100 rounded-2xl flex items-center justify-center mb-6">
            <CalendarIcon className="w-10 h-10 text-neutral-400" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 mb-2">No events available</h3>
          <p className="text-neutral-600 text-center max-w-sm">Check back later for new events and activities on campus.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event, index) => {
            const isRegistered = registeredEvents.has(event.id);
            const isFull = event.availableSpots === 0;
            const isRegistering = registeringId === event.id;
            const spotsPercentage = (event.availableSpots / event.capacity) * 100;
            const category = getCategory(event.title, event.society);
            const CategoryIcon = category.icon;

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className="bg-white rounded-2xl shadow-card-md hover:shadow-card-lg transition-all duration-300 overflow-hidden border border-neutral-200 group"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${category.color} mb-3`}>
                        <CategoryIcon className="w-3 h-3 mr-1.5" />
                        {category.name}
                      </div>
                      <h3 className="text-lg font-semibold text-neutral-900 mb-1 group-hover:text-primary-600 transition-colors line-clamp-2">
                        {event.title}
                      </h3>
                      <p className="text-sm text-neutral-500">{event.society}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2.5 mb-6">
                    <div className="flex items-center text-sm text-neutral-600">
                      <CalendarIcon className="w-4 h-4 mr-3 text-neutral-400 flex-shrink-0" />
                      <span className="truncate">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center text-sm text-neutral-600">
                      <ClockIcon className="w-4 h-4 mr-3 text-neutral-400 flex-shrink-0" />
                      <span className="truncate">{new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="flex items-center text-sm text-neutral-600">
                      <MapPinIcon className="w-4 h-4 mr-3 text-neutral-400 flex-shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <UsersIcon className="w-4 h-4 mr-3 text-neutral-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between mb-1.5">
                          <span className="text-neutral-500 text-xs">{spotsPercentage < 20 ? 'Filling fast' : 'Available'}</span>
                          <span className={`font-semibold text-xs ${isFull ? 'text-danger-600' : spotsPercentage < 20 ? 'text-accent-600' : 'text-secondary-600'}`}>
                            {event.availableSpots} / {event.capacity}
                          </span>
                        </div>
                        <div className="w-full bg-neutral-100 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-all duration-500 ${
                              isFull ? 'bg-danger-500' : spotsPercentage < 20 ? 'bg-accent-500' : 'bg-secondary-500'
                            }`}
                            style={{ width: `${spotsPercentage}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRegister(event.id)}
                    disabled={isRegistered || isFull || !token || isRegistering}
                    className={`w-full py-2.5 px-4 rounded-xl font-medium text-sm transition-all ${
                      isRegistered
                        ? 'bg-secondary-100 text-secondary-700 cursor-not-allowed'
                        : isFull
                        ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                        : !token
                        ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                        : 'bg-primary hover:bg-primary-600 text-white shadow-card hover:shadow-card-md'
                    }`}
                  >
                    {isRegistering ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Registering...
                      </span>
                    ) : isRegistered ? (
                      <span className="flex items-center justify-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Registered
                      </span>
                    ) : isFull ? (
                      'Event Full'
                    ) : !token ? (
                      'Sign in to register'
                    ) : (
                      'Register'
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EventFeed;
