import { useEffect, useState, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { ExternalLink, Loader } from 'lucide-react';
import { toast } from 'react-toastify';

const MyTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchMyTickets = async () => {
            try {
                setLoading(true);
                const { data } = await api.get('/tickets/my-tickets');
                setTickets(data);
            } catch (error) {
                console.error("Error fetching tickets:", error);
                toast.error("Failed to load your tickets");
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchMyTickets();
        }
    }, [user]);

    if (loading) {
        return (
            <div className="container mx-auto p-6 flex justify-center items-center min-h-[60vh]">
                <Loader className="animate-spin w-8 h-8 text-blue-600" />
            </div>
        );
    }

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-3xl font-bold mb-6">My NFT Tickets</h1>
            
            {tickets.length === 0 ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
                    <p className="text-gray-600">No tickets yet. <a href="/" className="text-blue-600 hover:underline font-bold">Browse events</a> to purchase tickets!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tickets.map((ticket) => (
                        <div key={ticket._id} className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-600 relative overflow-hidden hover:shadow-lg transition">
                            <div className="absolute top-0 right-0 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-bl-lg font-bold">
                                POLYGON SECURED
                            </div>
                            
                            <h3 className="text-xl font-bold mb-2">{ticket.event?.title || 'Event'}</h3>
                            <p className="text-gray-500 text-sm mb-4">
                                {ticket.event?.date && new Date(ticket.event.date).toDateString()}
                            </p>
                            
                            <div className="bg-gray-100 p-3 rounded-lg mb-4">
                                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Wallet Address</p>
                                <p className="text-xs font-mono text-gray-700 truncate">{ticket.walletAddress}</p>
                            </div>

                            <div className="bg-gray-100 p-3 rounded-lg mb-4">
                                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Transaction Hash</p>
                                <a 
                                    href={`https://amoy.polygonscan.com/tx/${ticket.txHash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 text-xs font-mono hover:underline flex items-center gap-1"
                                >
                                    {ticket.txHash.substring(0, 10)}...
                                    <ExternalLink size={12} />
                                </a>
                            </div>

                            <div className="text-xs text-gray-500">
                                Purchased: {new Date(ticket.createdAt).toLocaleDateString()}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyTickets;