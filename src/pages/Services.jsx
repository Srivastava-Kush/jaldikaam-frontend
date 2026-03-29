import { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { Search, Filter, Star } from 'lucide-react';

const Services = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('');

    useEffect(() => {
        const fetchServices = async () => {
            try {
                let query = '?';
                if (searchTerm) query += `keyword=${searchTerm}&`;
                if (category) query += `category=${category}&`;

                const response = await api.get(`/services${query}`);
                setServices(response.data);
            } catch (error) {
                console.error("Error fetching services:", error);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(() => {
            fetchServices();
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchTerm, category]);

    const categories = [
        "Plumbing",
        "Electrical",
        "Cleaning",
        "Carpentry",
        "Painting",
        "Appliance Repair",
        "Beauty & Grooming",
        "Moving Services"
    ];

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalf = rating - fullStars >= 0.5;
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />);
            } else if (i === fullStars && hasHalf) {
                stars.push(<Star key={i} className="h-4 w-4 fill-yellow-400/50 text-yellow-400" />);
            } else {
                stars.push(<Star key={i} className="h-4 w-4 text-gray-300" />);
            }
        }
        return stars;
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Find the Perfect Professional</h1>

                {/* Search and Filter */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="relative flex-grow">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            placeholder="Search for services..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="relative min-w-[200px]">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Filter className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Service Grid */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.length > 0 ? (
                            services.map((service) => (
                                <Link key={service._id} to={`/services/${service._id}`} className="group block bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden border border-gray-100">
                                    <div className="h-48 bg-gray-200 w-full object-cover">
                                        {service.images && service.images.length > 0 ? (
                                            <img src={service.images[0]} alt={service.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-indigo-100 text-indigo-500">
                                                No Image
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                                {service.category}
                                            </span>
                                            <span className="text-lg font-bold text-gray-900">₹{service.baseRatePerHour}/hr</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{service.title}</h3>
                                        <p className="text-gray-600 text-sm line-clamp-2 mb-4">{service.description}</p>

                                        {/* Rating & Reviews */}
                                        <div className="flex items-center mb-3">
                                            <div className="flex items-center">
                                                {renderStars(service.averageRating || 0)}
                                            </div>
                                            <span className="ml-2 text-sm font-medium text-gray-700">
                                                {service.averageRating ? service.averageRating.toFixed(1) : '0.0'}
                                            </span>
                                            <span className="mx-1 text-gray-400">·</span>
                                            <span className="text-sm text-gray-500">
                                                {service.totalReviews || 0} {(service.totalReviews || 0) === 1 ? 'review' : 'reviews'}
                                            </span>
                                        </div>

                                        <div className="flex items-center text-sm text-gray-500">
                                            <div className="flex items-center">
                                                <div className="bg-gray-200 rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold mr-2">
                                                    {service.professional?.personalInfo?.fullName?.charAt(0) || 'P'}
                                                </div>
                                                <span>{service.professional?.personalInfo?.fullName || 'Professional'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12">
                                <p className="text-gray-500 text-lg">No services found matching your criteria.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Services;
