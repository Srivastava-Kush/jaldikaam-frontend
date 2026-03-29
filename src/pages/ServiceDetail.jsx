import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
    Star, Clock, ChevronLeft,
    ChevronRight, AlertCircle, MessageSquare, User
} from 'lucide-react';

const ServiceDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [reviews, setReviews] = useState([]);
    const [reviewsLoaded, setReviewsLoaded] = useState(false);
    const [reviewsLoading, setReviewsLoading] = useState(false);

    const nextImage = () => {
        if (service?.images?.length) {
            setCurrentImageIndex((prev) => (prev + 1) % service.images.length);
        }
    };

    const prevImage = () => {
        if (service?.images?.length) {
            setCurrentImageIndex((prev) => (prev - 1 + service.images.length) % service.images.length);
        }
    };

    useEffect(() => {
        const fetchService = async () => {
            try {
                const response = await api.get(`/services/${id}`);
                setService(response.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load service');
            } finally {
                setLoading(false);
            }
        };
        fetchService();
    }, [id]);

    const loadReviews = async () => {
        setReviewsLoading(true);
        try {
            const response = await api.get(`/reviews/service/${id}`);
            setReviews(response.data);
            setReviewsLoaded(true);
        } catch (err) {
            console.error("Failed to load reviews:", err);
        } finally {
            setReviewsLoading(false);
        }
    };

    const renderStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Star
                    key={i}
                    className={`h-4 w-4 ${i <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                />
            );
        }
        return stars;
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div></div>;
    if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;
    if (!service) return <div className="flex justify-center items-center h-screen">Service not found</div>;

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="h-96 relative group bg-gray-200">
                        {service.images && service.images.length > 0 ? (
                            <>
                                <img
                                    src={service.images[currentImageIndex]}
                                    alt={service.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                {service.images.length > 1 && (
                                    <>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
                                        >
                                            <ChevronLeft className="h-6 w-6" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
                                        >
                                            <ChevronRight className="h-6 w-6" />
                                        </button>
                                        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                                            {service.images.map((_, idx) => (
                                                <div
                                                    key={idx}
                                                    className={`h-2 w-2 rounded-full ${idx === currentImageIndex ? 'bg-white' : 'bg-white/50'}`}
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}
                            </>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-indigo-100 text-indigo-500 text-2xl font-bold">
                                No Image
                            </div>
                        )}
                    </div>
                    <div className="p-8 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800 mb-4">
                                        {service.category}
                                    </span>
                                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{service.title}</h1>

                                    {/* Rating & Review count */}
                                    <div className="flex items-center mb-4">
                                        <div className="flex items-center">
                                            {renderStars(service.averageRating || 0)}
                                        </div>
                                        <span className="ml-2 text-sm font-semibold text-gray-700">
                                            {service.averageRating ? service.averageRating.toFixed(1) : '0.0'}
                                        </span>
                                        <span className="mx-1 text-gray-400">·</span>
                                        <span className="text-sm text-gray-500">
                                            {service.totalReviews || 0} {(service.totalReviews || 0) === 1 ? 'review' : 'reviews'}
                                        </span>
                                    </div>

                                    <div className="flex items-center text-gray-600 mb-6">
                                        <div className="bg-gray-200 rounded-full h-8 w-8 flex items-center justify-center font-bold mr-2">
                                            {service.professional?.personalInfo?.fullName?.charAt(0)}
                                        </div>
                                        <span>Provided by <span className="font-semibold">{service.professional?.personalInfo?.fullName}</span></span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-3xl font-bold text-indigo-600">₹{service.baseRatePerHour}</p>
                                    <p className="text-sm text-gray-500">per hour</p>
                                </div>
                            </div>

                            <div className="prose prose-indigo max-w-none text-gray-600 mb-8">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                                <p>{service.description}</p>
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-8">
                            {user ? (
                                user.role === 'customer' ? (
                                    <Link to={`/book/${service._id}`} className="block w-full bg-indigo-600 text-white text-center px-6 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                                        Book This Service
                                    </Link>
                                ) : (
                                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                                        <div className="flex">
                                            <div className="flex-shrink-0">
                                                <AlertCircle className="h-5 w-5 text-yellow-400" aria-hidden="true" />
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm text-yellow-700">
                                                    Log in as a customer to book services.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <Link to="/login" className="block w-full bg-gray-900 text-white text-center px-6 py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition">
                                    Login to Book
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Reviews Section */}
            <div className="mt-8 bg-white rounded-2xl shadow-xl p-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <MessageSquare className="h-6 w-6 mr-2 text-indigo-500" />
                        Reviews
                        <span className="ml-2 text-sm font-normal text-gray-500">
                            ({service.totalReviews || 0})
                        </span>
                    </h2>
                    {!reviewsLoaded && (
                        <button
                            onClick={loadReviews}
                            disabled={reviewsLoading}
                            className="inline-flex items-center px-4 py-2 border border-indigo-300 rounded-lg text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition disabled:opacity-50"
                        >
                            {reviewsLoading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-indigo-500 mr-2"></div>
                                    Loading...
                                </>
                            ) : (
                                'Load Reviews'
                            )}
                        </button>
                    )}
                </div>

                {reviewsLoaded && reviews.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No reviews yet for this service.</p>
                )}

                {reviewsLoaded && reviews.length > 0 && (
                    <div className="space-y-6">
                        {reviews.map((review) => (
                            <div key={review._id} className="border-b border-gray-100 pb-6 last:border-0">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center">
                                        <div className="bg-indigo-100 rounded-full h-10 w-10 flex items-center justify-center mr-3">
                                            <User className="h-5 w-5 text-indigo-600" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">
                                                {review.customer?.personalInfo?.fullName || 'Anonymous'}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {review.customer?.email}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-sm text-gray-400">{formatDate(review.createdAt)}</span>
                                </div>
                                <div className="flex items-center mt-2 mb-1">
                                    {renderStars(review.rating)}
                                    <span className="ml-2 text-sm font-medium text-gray-600">{review.rating}/5</span>
                                </div>
                                {review.comment && (
                                    <p className="text-gray-700 mt-2">{review.comment}</p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ServiceDetail;
