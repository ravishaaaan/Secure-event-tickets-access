import { useState } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import LocationPicker from '../components/LocationPicker';
import { Plus, MapPin, Calendar, Image as ImageIcon, Trash2, Ticket } from 'lucide-react';

const AdminDashboard = () => {
    // 1. Basic Event Details State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        date: '',
        time: '',
        banner: ''
    });

    // 2. Ticket Management State (Array of tickets)
    const [tickets, setTickets] = useState([]);
    const [currentTicket, setCurrentTicket] = useState({ category: '', price: '', amount: '' });

    // Handle Basic Inputs
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle Ticket Inputs
    const handleTicketChange = (e) => {
        setCurrentTicket({ ...currentTicket, [e.target.name]: e.target.value });
    };

    // Add Ticket to the List
    const addTicket = (e) => {
        e.preventDefault(); // Prevent form submit
        if (!currentTicket.category || !currentTicket.price || !currentTicket.amount) {
            toast.error("Please fill all ticket fields");
            return;
        }
        setTickets([...tickets, { 
            category: currentTicket.category, 
            price: Number(currentTicket.price), 
            amount: Number(currentTicket.amount) 
        }]);
        setCurrentTicket({ category: '', price: '', amount: '' }); // Reset inputs
    };

    // Remove Ticket from List
    const removeTicket = (index) => {
        setTickets(tickets.filter((_, i) => i !== index));
    };

    // Submit Final Event
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (tickets.length === 0) {
            toast.error("Please add at least one ticket category!");
            return;
        }

        try {
            const eventPayload = {
                ...formData,
                tickets: tickets // Send the array of tickets
            };

            const { data } = await api.post('/events', eventPayload);
            toast.success('Event Created Successfully!');
            console.log('Created:', data);
            
            // Reset Everything
            setFormData({ title: '', description: '', location: '', date: '', time: '', banner: '' });
            setTickets([]);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create event");
        }
    };

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-3xl font-bold mb-8 text-gray-800">Admin Dashboard</h1>

            <div className="bg-white rounded-xl shadow-lg p-8 max-w-5xl mx-auto border border-gray-100">
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-blue-600">
                    <Plus size={24} /> Create New Event
                </h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Column: Event Details */}
                    <div className="space-y-5">
                        <h3 className="text-gray-500 font-bold uppercase text-xs tracking-wider">Event Details</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                            <input name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Neon Music Fest" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea name="description" value={formData.description} onChange={handleChange} required placeholder="Event details..." className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Banner Image URL</label>
                            <div className="flex items-center gap-2 border rounded-lg p-2 bg-gray-50">
                                <ImageIcon size={20} className="text-gray-400" />
                                <input name="banner" value={formData.banner} onChange={handleChange} required placeholder="https://..." className="w-full bg-transparent outline-none" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input type="date" name="date" value={formData.date} onChange={handleChange} required className="w-full p-2 border rounded-lg outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                                <input type="time" name="time" value={formData.time} onChange={handleChange} required className="w-full p-2 border rounded-lg outline-none" />
                            </div>
                        </div>
                        {/* UPDATED LOCATION SECTION */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Event Location</label>
                            
                            <LocationPicker onLocationSelect={(loc) => {
                                // Update the form with the name
                                setFormData({ 
                                    ...formData, 
                                    location: loc.address, // e.g. "Lotus Tower"
                                    // We can save the link in a hidden way or just use the address.
                                    // For now, let's put the link in the location text so you see it works.
                                    // Ideally, you'd add a 'mapLink' field to your DB schema later.
                                    description: formData.description + `\n\nMap: ${loc.link}` 
                                });
                            }} />

                            {/* Preview what was selected */}
                            <div className="mt-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Selected Address</label>
                                <input 
                                    value={formData.location} 
                                    readOnly 
                                    className="w-full p-2 bg-gray-100 border rounded text-gray-700 text-sm mt-1" 
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Ticket Manager */}
                    <div className="space-y-5">
                        <h3 className="text-gray-500 font-bold uppercase text-xs tracking-wider">Ticket Categories</h3>
                        
                        {/* Ticket Input Box */}
                        <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Category Name</label>
                                    <input name="category" value={currentTicket.category} onChange={handleTicketChange} placeholder="e.g. VIP, Student, General" className="w-full p-2 border rounded focus:ring-1 focus:ring-blue-500" />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Price (LKR)</label>
                                        <input type="number" name="price" value={currentTicket.price} onChange={handleTicketChange} placeholder="5000" className="w-full p-2 border rounded focus:ring-1 focus:ring-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Supply</label>
                                        <input type="number" name="amount" value={currentTicket.amount} onChange={handleTicketChange} placeholder="100" className="w-full p-2 border rounded focus:ring-1 focus:ring-blue-500" />
                                    </div>
                                </div>
                                <button type="button" onClick={addTicket} className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition flex items-center justify-center gap-2">
                                    <Plus size={16} /> Add Ticket Category
                                </button>
                            </div>
                        </div>

                        {/* List of Added Tickets */}
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {tickets.length === 0 && (
                                <p className="text-sm text-gray-400 text-center italic mt-4">No tickets added yet.</p>
                            )}
                            {tickets.map((ticket, index) => (
                                <div key={index} className="flex justify-between items-center bg-white p-3 rounded-lg border shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-green-100 p-2 rounded-full text-green-600">
                                            <Ticket size={18} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800">{ticket.category}</p>
                                            <p className="text-xs text-gray-500">{ticket.amount} Tickets available</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="font-bold text-blue-600">LKR {ticket.price}</span>
                                        <button type="button" onClick={() => removeTicket(index)} className="text-red-400 hover:text-red-600 transition">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="md:col-span-2 mt-4 pt-4 border-t">
                        <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold py-4 rounded-xl transition transform active:scale-[0.98] shadow-lg text-lg">
                            🚀 Publish Event to Platform
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminDashboard;