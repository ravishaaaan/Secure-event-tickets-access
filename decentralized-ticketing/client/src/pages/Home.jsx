import { useEffect, useState } from 'react';
import api from '../utils/api';
import EventCard from '../components/EventCard';
import { Search } from 'lucide-react';

const Home = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch events from Backend on load
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const { data } = await api.get('/events');
                setEvents(data);
            } catch (error) {
                console.error("Failed to fetch events:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    // Filter events based on search
    const filteredEvents = events.filter(event => 
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container mx-auto px-6 py-8">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-10 mb-10 text-white text-center shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Discover Blockchain Events</h1>
                    <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">Secure, transparent, and fraud-proof ticketing powered by Polygon.</p>
                    
                    {/* Search Bar */}
                    <div className="max-w-xl mx-auto relative text-gray-800">
                        <input 
                            type="text" 
                            placeholder="Search events by name or location..." 
                            className="w-full p-4 pl-12 rounded-full shadow-xl focus:ring-4 focus:ring-blue-400/50 outline-none transition"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Search className="absolute left-4 top-4 text-gray-400" />
                    </div>
                </div>
                
                {/* Decorative Circles */}
                <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-400/20 rounded-full translate-x-1/2 translate-y-1/2 blur-2xl"></div>
            </div>

            {/* Events Grid */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Upcoming Events</h2>
                
                {loading ? (
                    <p className="text-center text-gray-500 py-10">Loading events...</p>
                ) : filteredEvents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredEvents.map((event) => (
                            <EventCard key={event._id} event={event} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <p className="text-gray-500 text-lg">No events found matching "{searchTerm}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;