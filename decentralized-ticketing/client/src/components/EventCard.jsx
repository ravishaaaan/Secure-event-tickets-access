import { Link } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';

const EventCard = ({ event }) => {
    // Calculate the lowest price from the ticket array
    const lowestPrice = event.tickets && event.tickets.length > 0 
        ? Math.min(...event.tickets.map(t => t.price)) 
        : 0;

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 border border-gray-100 flex flex-col h-full">
            {/* Event Image */}
            <div className="h-48 overflow-hidden relative">
                <img 
                    src={event.banner} 
                    alt={event.title} 
                    className="w-full h-full object-cover transform hover:scale-105 transition duration-500"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-blue-600 shadow-sm">
                    {event.tickets.length} Ticket Types
                </div>
            </div>

            {/* Content */}
            <div className="p-5 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-800 line-clamp-1">{event.title}</h3>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4 flex-grow">
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                        <Calendar size={16} className="text-blue-500" />
                        <span>{new Date(event.date).toDateString()} • {event.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                        <MapPin size={16} className="text-red-500" />
                        <span className="line-clamp-1">{event.location}</span>
                    </div>
                </div>

                {/* Footer: Price & Button */}
                <div className="border-t pt-4 flex items-center justify-between mt-auto">
                    <div>
                        <p className="text-xs text-gray-400 font-medium">Starting from</p>
                        <p className="text-lg font-bold text-blue-600">LKR {lowestPrice}</p>
                    </div>
                    <Link 
                        to={`/event/${event._id}`} 
                        className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
                    >
                        View Details
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default EventCard;