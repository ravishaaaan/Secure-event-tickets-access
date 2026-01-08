import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';
import { Search, MapPin } from 'lucide-react';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Helper component to move the map when location changes
function FlyToLocation({ coords }) {
    const map = useMap();
    useEffect(() => {
        if (coords) {
            map.flyTo(coords, 16, { duration: 2 });
        }
    }, [coords, map]);
    return null;
}

const LocationPicker = ({ onLocationSelect }) => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [position, setPosition] = useState({ lat: 6.9271, lng: 79.8612 }); // Default: Colombo
    const [showSuggestions, setShowSuggestions] = useState(false);

    // 1. Handle Typing & Searching
    const handleSearch = async (e) => {
        const value = e.target.value;
        setQuery(value);
        
        if (value.length > 2) {
            try {
                // Free API call to OpenStreetMap
                const { data } = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${value}`);
                setSuggestions(data);
                setShowSuggestions(true);
            } catch (error) {
                console.error("Search error", error);
            }
        } else {
            setSuggestions([]);
        }
    };

    // 2. Handle Selecting a Suggestion
    const selectSuggestion = (item) => {
        const lat = parseFloat(item.lat);
        const lng = parseFloat(item.lon);
        
        // Update State
        setQuery(item.display_name);
        setPosition({ lat, lng });
        setSuggestions([]);
        setShowSuggestions(false);

        // Send data back to AdminDashboard
        // We create a Google Maps Link for the final user
        const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
        
        onLocationSelect({
            address: item.display_name.split(',')[0], // Short Name (e.g., Lotus Tower)
            fullAddress: item.display_name,
            link: googleMapsLink
        });
    };

    return (
        <div className="space-y-3">
            {/* Search Input */}
            <div className="relative">
                <div className="flex items-center border-2 border-blue-100 rounded-lg overflow-hidden bg-white focus-within:ring-2 focus-within:ring-blue-400">
                    <div className="p-3 text-gray-400">
                        <Search size={20} />
                    </div>
                    <input 
                        type="text" 
                        value={query}
                        onChange={handleSearch}
                        placeholder="Search location (e.g. Lotus Tower)..." 
                        className="w-full p-3 outline-none text-gray-700 font-medium"
                    />
                </div>

                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                    <ul className="absolute z-50 w-full bg-white border border-gray-200 mt-1 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                        {suggestions.map((item) => (
                            <li 
                                key={item.place_id} 
                                onClick={() => selectSuggestion(item)}
                                className="p-3 hover:bg-blue-50 cursor-pointer text-sm text-gray-700 border-b last:border-0 flex items-center gap-2"
                            >
                                <MapPin size={16} className="text-blue-500 shrink-0" />
                                {item.display_name}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* The Map */}
            <div className="h-64 w-full rounded-xl overflow-hidden border border-gray-200 shadow-inner z-0 relative">
                <MapContainer center={[position.lat, position.lng]} zoom={13} style={{ height: "100%", width: "100%" }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={[position.lat, position.lng]} />
                    <FlyToLocation coords={[position.lat, position.lng]} />
                </MapContainer>
            </div>
        </div>
    );
};

export default LocationPicker;