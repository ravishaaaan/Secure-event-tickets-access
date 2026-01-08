import { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { Calendar, MapPin, Clock, Ticket } from 'lucide-react';
import { toast } from 'react-toastify';

// Import Contexts for Wallet and User
import { Web3Context } from '../context/Web3Context';
import { AuthContext } from '../context/AuthContext';

const EventDetails = () => {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [payHereLoaded, setPayHereLoaded] = useState(false);

    // Get Wallet and User Data
    const { currentAccount, connectWallet } = useContext(Web3Context);
    const { user } = useContext(AuthContext);

    // Check if PayHere script is loaded
    useEffect(() => {
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds max wait
        
        const checkPayHere = () => {
            if (window.payhere) {
                setPayHereLoaded(true);
                console.log('✅ PayHere loaded successfully');
            } else if (attempts < maxAttempts) {
                attempts++;
                console.log('⏳ Waiting for PayHere to load... Attempt:', attempts);
                setTimeout(checkPayHere, 100);
            } else {
                console.error('❌ PayHere failed to load after 5 seconds');
                toast.error('Payment gateway failed to load. Please refresh the page.', {
                    autoClose: false
                });
                setPayHereLoaded(false); // Still set to false but stop checking
            }
        };
        
        // Start checking after a short delay to let script tag load
        setTimeout(checkPayHere, 500);
    }, []);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const { data } = await api.get(`/events/${id}`);
                setEvent(data);
            } catch (error) {
                console.error("Failed to fetch event", error);
                toast.error("Could not load event details.");
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    // --- PAYMENT & MINTING LOGIC STARTS HERE ---
    const handleBuyTicket = async (ticketPrice) => {
        // 0. Check if PayHere is loaded
        if (!payHereLoaded || !window.payhere) {
            toast.error("Payment gateway is still loading. Please wait...");
            return;
        }

        // 1. Check if Wallet is Connected
        if (!currentAccount) {
            toast.info("Please connect your wallet first!");
            connectWallet();
            return;
        }

        // 2. Generate Unique Order ID
        const orderId = `ORDER_${Date.now()}`;

        try {
            toast.info("Preparing payment...");

            // 3. Get Security Hash from Backend
            const { data: hashData } = await api.post('/payment/hash', {
                order_id: orderId,
                amount: ticketPrice,
                currency: "LKR"
            });

            console.log('Payment hash received:', hashData);

            // Format amount exactly as PayHere expects
            const amountFormatted = parseFloat(ticketPrice)
                .toLocaleString('en-us', { minimumFractionDigits: 2 })
                .replaceAll(',', '');

            // 4. Configure PayHere Payment Object (All required fields per documentation)
            const payment = {
                sandbox: true, // Set to true for testing
                merchant_id: hashData.merchant_id,
                return_url: "http://localhost:5173/event/" + id,
                cancel_url: "http://localhost:5173/event/" + id,
                notify_url: "http://localhost:5001/api/payment/notify",
                order_id: orderId,
                items: event.title,
                amount: amountFormatted,
                currency: "LKR",
                hash: hashData.hash,
                first_name: user?.name?.split(' ')[0] || "Guest",
                last_name: user?.name?.split(' ')[1] || "",
                email: user?.email || "guest@test.com",
                phone: "0771234567",
                address: "Colombo, Sri Lanka",
                city: "Colombo",
                country: "Sri Lanka",
            };

            console.log('Opening PayHere with config:', { 
                ...payment, 
                hash: '***', 
                amount: amountFormatted 
            });

            // 5. Define What Happens on Success
            window.payhere.onCompleted = async function onCompleted(orderId) {
                toast.loading("Payment Success! Minting NFT to your wallet...");
                
                try {
                    // 6. Call Backend to Mint the NFT
                    await api.post('/payment/mint', {
                        walletAddress: currentAccount,
                        eventId: event._id // Pass the actual MongoDB Event ID
                    });
                    toast.dismiss();
                    toast.success("🎉 NFT Ticket Minted Successfully!");
                } catch (err) {
                    toast.dismiss();
                    toast.error("Payment received, but Minting failed.");
                    console.error(err);
                }
            };

            window.payhere.onDismissed = function onDismissed() {
                toast.error("Payment Cancelled");
            };

            window.payhere.onError = function onError(error) {
                console.error("PayHere Error:", error);
                toast.error("Payment Error: " + error);
            };

            // 7. Open the PayHere Popup
            window.payhere.startPayment(payment);

        } catch (error) {
            console.error('Payment initiation error:', error);
            toast.error(error.response?.data?.message || "Failed to initiate payment");
        }
    };
    // --- PAYMENT LOGIC ENDS HERE ---

    if (loading) return <div className="text-center py-20">Loading Event Details...</div>;
    if (!event) return <div className="text-center py-20 text-red-500">Event not found!</div>;

    const openMap = () => {
        // Simple Google Maps Link
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
        window.open(mapUrl, '_blank');
    };

    return (
        <div className="container mx-auto px-6 py-8">
            {/* PayHere Loading Banner */}
            {!payHereLoaded && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
                    <div className="flex items-center gap-3">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-yellow-600"></div>
                        <p className="text-yellow-800 font-medium">
                            Loading payment gateway... Please wait before purchasing tickets.
                        </p>
                    </div>
                </div>
            )}
            
            {/* Banner Section */}
            <div className="h-64 md:h-96 w-full rounded-2xl overflow-hidden shadow-xl mb-8 relative">
                <img src={event.banner} alt={event.title} className="w-full h-full object-cover" />
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/70 to-transparent"></div>
                <div className="absolute bottom-6 left-6 text-white">
                    <h1 className="text-4xl md:text-5xl font-bold mb-2 shadow-sm">{event.title}</h1>
                    <div className="flex items-center gap-4 text-sm md:text-base">
                        <span className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
                            <Calendar size={16} /> {new Date(event.date).toDateString()}
                        </span>
                        <span className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
                            <Clock size={16} /> {event.time}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Description & Location */}
                <div className="md:col-span-2 space-y-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold mb-4 text-gray-800">About this Event</h2>
                        <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                            {(event.description || '').replace(/Map: http.*/, '')}
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Location</h2>
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3 text-gray-600">
                                <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                                    <MapPin size={24} />
                                </div>
                                <div>
                                    <p className="font-semibold text-lg text-gray-800">{event.location}</p>
                                    <p className="text-sm text-gray-500">Click button to view on map</p>
                                </div>
                            </div>
                            <button onClick={openMap} className="border border-blue-600 text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-50 transition">
                                Get Directions
                            </button>
                        </div>
                    </div>
                </div>

                {/* Ticket Selection Area */}
                <div className="md:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <Ticket className="text-blue-600" /> Select Tickets
                        </h3>
                        
                        <div className="space-y-4">
                            {(event.tickets || []).map((ticket, index) => (
                                <div key={index} className="border rounded-lg p-4 hover:border-blue-500 transition relative group">
                                    <div className="flex justify-between items-center mb-1">
                                        <h4 className="font-bold text-gray-800">{ticket.category}</h4>
                                        <span className="font-bold text-blue-600 text-lg">LKR {ticket.price}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-3">{ticket.amount} tickets available</p>
                                    
                                    {/* --- THE BUTTON IS HERE --- */}
                                    <button 
                                        onClick={() => handleBuyTicket(ticket.price)}
                                        disabled={!payHereLoaded}
                                        className={`w-full py-2 rounded-lg font-medium transition shadow-md ${
                                            !payHereLoaded 
                                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                                : 'bg-gray-900 text-white hover:bg-gray-800'
                                        }`}
                                    >
                                        {!payHereLoaded 
                                            ? "Loading Payment..." 
                                            : currentAccount 
                                                ? "Buy Ticket" 
                                                : "Connect Wallet to Buy"
                                        }
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 pt-6 border-t text-center text-xs text-gray-400">
                            Powered by Polygon Blockchain. <br/> Secure & Non-Transferable.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetails;