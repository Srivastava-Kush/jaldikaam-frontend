import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash2, Calendar, Check, X, CheckCircle, Clock, ShieldCheck, AlertTriangle, XCircle, Star, Settings, User, DollarSign, Briefcase, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const { user } = useAuth();
    const [services, setServices] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [myReviews, setMyReviews] = useState(null);
    const [activeTab, setActiveTab] = useState('services');
    const [loading, setLoading] = useState(true);
    const [reviewsLoading, setReviewsLoading] = useState(false);
    const [profileData, setProfileData] = useState(null);

    const fetchData = async () => {
        try {
            const [servicesRes, bookingsRes, profileRes] = await Promise.all([
                api.get(`/services?professional=${user._id}`),
                api.get('/bookings'),
                api.get('/auth/me')
            ]);
            setServices(servicesRes.data);
            setBookings(bookingsRes.data);
            setProfileData(profileRes.data);
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    const fetchMyReviews = async () => {
        setReviewsLoading(true);
        try {
            const res = await api.get('/reviews/my-reviews');
            setMyReviews(res.data);
        } catch (error) {
            console.error("Error fetching reviews:", error);
            toast.error("Failed to load reviews");
        } finally {
            setReviewsLoading(false);
        }
    };

    useEffect(() => {
        if (user && user.role === 'professional') {
            fetchData();
        }
    }, [user]);

    useEffect(() => {
        if (activeTab === 'reviews' && !myReviews) {
            fetchMyReviews();
        }
    }, [activeTab]);

    const handleDeleteService = async (id) => {
        if (window.confirm("Are you sure you want to delete this service?")) {
            try {
                await api.delete(`/services/${id}`);
                setServices(services.filter(service => service._id !== id));
                toast.success("Service deleted");
            } catch (error) {
                toast.error("Failed to delete service");
            }
        }
    };

    const handleBookingAction = async (id, action) => {
        try {
            await api.put(`/bookings/${id}/${action}`);
            toast.success(`Booking ${action === 'verify' ? 'verified' : action + 'ed'} successfully`);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${action} booking`);
        }
    };

    const getStatusBadge = (status) => {
        const map = {
            pending: 'bg-yellow-100 text-yellow-800',
            accepted: 'bg-blue-100 text-blue-800',
            advance_paid: 'bg-indigo-100 text-indigo-800',
            completed: 'bg-orange-100 text-orange-800',
            final_payment_paid: 'bg-purple-100 text-purple-800',
            verified: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800',
            rejected: 'bg-red-100 text-red-800',
            expired: 'bg-gray-100 text-gray-800'
        };
        return map[status] || 'bg-gray-100 text-gray-800';
    };

    const getStatusLabel = (status) => {
        const map = {
            pending: 'Pending',
            accepted: 'Accepted',
            advance_paid: 'Advance Paid',
            completed: 'Work Completed',
            final_payment_paid: 'Final Payment Received',
            verified: 'Verified',
            cancelled: 'Cancelled',
            rejected: 'Rejected',
            expired: 'Expired'
        };
        return map[status] || status;
    };

    const renderStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Star key={i} className={`h-4 w-4 ${i <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
            );
        }
        return stars;
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    const renderProfessionalActions = (booking) => {
        switch (booking.status) {
            case 'pending':
                return (
                    <div className="flex space-x-3">
                        <button onClick={() => handleBookingAction(booking._id, 'accept')} className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700">
                            <Check className="h-4 w-4 mr-1" /> Accept
                        </button>
                        <button onClick={() => handleBookingAction(booking._id, 'reject')} className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700">
                            <X className="h-4 w-4 mr-1" /> Reject
                        </button>
                    </div>
                );
            case 'accepted':
                return (
                    <div className="flex items-center space-x-2">
                        <Clock className="h-5 w-5 text-blue-500" />
                        <span className="text-sm font-medium text-blue-700">Waiting for Advance Payment</span>
                    </div>
                );
            case 'advance_paid':
                return (
                    <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                            <CheckCircle className="h-5 w-5 text-indigo-500" />
                            <span className="text-sm font-medium text-indigo-700">Advance Received</span>
                        </div>
                        <div className="flex space-x-3">
                            <button onClick={() => handleBookingAction(booking._id, 'complete')} className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                                <CheckCircle className="h-4 w-4 mr-1" /> Mark Complete
                            </button>
                            <button onClick={() => { if (window.confirm("Cancel this booking? The advance will be refunded.")) handleBookingAction(booking._id, 'cancel'); }} className="inline-flex items-center px-3 py-1 border border-red-300 text-sm leading-4 font-medium rounded-md text-red-700 bg-white hover:bg-red-50">
                                <X className="h-4 w-4 mr-1" /> Cancel
                            </button>
                        </div>
                    </div>
                );
            case 'completed':
                return (
                    <div className="flex items-center space-x-2">
                        <Clock className="h-5 w-5 text-orange-500 animate-pulse" />
                        <span className="text-sm font-medium text-orange-700">Waiting for Final Payment</span>
                    </div>
                );
            case 'final_payment_paid':
                return (
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-purple-700">Final Payment Received. Please Verify Completion.</p>
                        <button onClick={() => handleBookingAction(booking._id, 'verify')} className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                            <ShieldCheck className="h-4 w-4 mr-2" /> Verify Completion
                        </button>
                    </div>
                );
            case 'verified':
                return (<div className="flex items-center space-x-2"><ShieldCheck className="h-5 w-5 text-green-600" /><span className="text-sm font-semibold text-green-700">Verified ✅</span></div>);
            case 'cancelled':
                return (<div className="flex items-center space-x-2"><XCircle className="h-5 w-5 text-red-500" /><span className="text-sm font-medium text-red-700">Cancelled</span></div>);
            case 'expired':
                return (<div className="flex items-center space-x-2"><AlertTriangle className="h-5 w-5 text-gray-500" /><span className="text-sm font-semibold text-gray-700">Booking Expired</span></div>);
            default:
                return null;
        }
    };

    if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div></div>;

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            {/* Profile Summary Section */}
            {profileData && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center mb-4 md:mb-0">
                            <div className="bg-indigo-100 rounded-full h-16 w-16 flex items-center justify-center mr-4">
                                {profileData.personalInfo?.profileImage ? (
                                    <img src={profileData.personalInfo.profileImage} alt="Profile" className="h-16 w-16 rounded-full object-cover" />
                                ) : (
                                    <User className="h-8 w-8 text-indigo-600" />
                                )}
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">{profileData.personalInfo?.fullName || 'Professional'}</h1>
                                {profileData.professionalDetails?.bio && (
                                    <p className="text-sm text-gray-500 mt-1 max-w-md truncate">{profileData.professionalDetails.bio}</p>
                                )}
                            </div>
                        </div>
                        <Link to="/settings" className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition">
                            <Settings className="h-4 w-4 mr-2" /> Edit Profile
                        </Link>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                            <Briefcase className="h-5 w-5 text-indigo-500 mx-auto mb-1" />
                            <p className="text-2xl font-bold text-gray-900">{profileData.professionalDetails?.experienceYears || 0}</p>
                            <p className="text-xs text-gray-500">Experience (yrs)</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                            <DollarSign className="h-5 w-5 text-green-500 mx-auto mb-1" />
                            <p className="text-2xl font-bold text-gray-900">₹{profileData.professionalDetails?.totalEarnings || 0}</p>
                            <p className="text-xs text-gray-500">Total Earnings</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                            <Calendar className="h-5 w-5 text-blue-500 mx-auto mb-1" />
                            <p className="text-2xl font-bold text-gray-900">{profileData.activity?.totalBookings || 0}</p>
                            <p className="text-xs text-gray-500">Total Bookings</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                            <Star className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
                            <p className="text-2xl font-bold text-gray-900">{profileData.activity?.averageRating ? profileData.activity.averageRating.toFixed(1) : '0.0'}</p>
                            <p className="text-xs text-gray-500">Avg Rating</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                            <BarChart3 className="h-5 w-5 text-purple-500 mx-auto mb-1" />
                            <p className="text-2xl font-bold text-gray-900">{profileData.activity?.totalReviews || 0}</p>
                            <p className="text-xs text-gray-500">Total Reviews</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-8">
                <nav className="-mb-px flex space-x-8">
                    {['services', 'bookings', 'reviews'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`${activeTab === tab ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize`}
                        >
                            {tab === 'services' ? 'My Services' : tab === 'bookings' ? 'Bookings' : 'My Reviews'}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Services Tab */}
            {activeTab === 'services' && (
                <div>
                    <div className="mb-6 flex justify-end">
                        <Link to="/add-service" className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition">
                            <Plus className="h-5 w-5 mr-1" /> Add New Service
                        </Link>
                    </div>
                    <div className="bg-white shadow overflow-hidden sm:rounded-md">
                        <ul className="divide-y divide-gray-200">
                            {services.length > 0 ? (
                                services.map((service) => (
                                    <li key={service._id}>
                                        <div className="px-4 py-4 sm:px-6 flex items-center justify-between">
                                            <div className="flex items-center">
                                                <div className="h-12 w-12 bg-gray-200 rounded-md overflow-hidden mr-4">
                                                    {service.images && service.images.length > 0 && (
                                                        <img src={service.images[0]} alt="" className="h-full w-full object-cover" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-lg font-medium text-indigo-600 truncate">{service.title}</p>
                                                    <div className="flex items-center mt-1">
                                                        <span className="text-sm text-gray-500 mr-3">{service.category}</span>
                                                        <div className="flex items-center">
                                                            {renderStars(service.averageRating || 0)}
                                                            <span className="ml-1 text-xs text-gray-500">({service.totalReviews || 0})</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-4">
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Active</span>
                                                <Link to={`/add-service/${service._id}`} className="text-gray-400 hover:text-blue-600"><Edit className="h-5 w-5" /></Link>
                                                <button onClick={() => handleDeleteService(service._id)} className="text-gray-400 hover:text-red-600"><Trash2 className="h-5 w-5" /></button>
                                            </div>
                                        </div>
                                    </li>
                                ))
                            ) : (
                                <li className="px-4 py-12 text-center text-gray-500">You haven't posted any services yet.</li>
                            )}
                        </ul>
                    </div>
                </div>
            )}

            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    <ul className="divide-y divide-gray-200">
                        {bookings.length > 0 ? (
                            bookings.map((booking) => (
                                <li key={booking._id}>
                                    <div className="px-4 py-4 sm:px-6">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center">
                                                <Calendar className="h-6 w-6 text-gray-400 mr-3" />
                                                <div>
                                                    <p className="text-sm font-medium text-indigo-600">{booking.customer?.personalInfo?.fullName} - {booking.service?.title}</p>
                                                    <p className="text-sm text-gray-500">{new Date(booking.startTime).toLocaleString()} - {new Date(booking.endTime).toLocaleTimeString()}</p>
                                                    <p className="text-sm font-medium text-gray-900 mt-1">₹{booking.totalAmount}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(booking.status)}`}>{getStatusLabel(booking.status)}</span>
                                        </div>
                                        <div className="mt-4 flex justify-end">{renderProfessionalActions(booking)}</div>
                                    </div>
                                </li>
                            ))
                        ) : (
                            <li className="px-4 py-12 text-center text-gray-500">No bookings found.</li>
                        )}
                    </ul>
                </div>
            )}

            {/* My Reviews Tab */}
            {activeTab === 'reviews' && (
                <div>
                    {reviewsLoading ? (
                        <div className="flex justify-center items-center h-40"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div></div>
                    ) : myReviews && myReviews.grouped && myReviews.grouped.length > 0 ? (
                        <div className="space-y-8">
                            {myReviews.grouped.map((group, idx) => (
                                <div key={idx} className="bg-white shadow sm:rounded-lg overflow-hidden">
                                    <div className="bg-indigo-50 px-6 py-3 border-b border-indigo-100">
                                        <h3 className="text-lg font-semibold text-indigo-800">{group.serviceTitle}</h3>
                                    </div>
                                    <ul className="divide-y divide-gray-100">
                                        {group.reviews.map((review) => (
                                            <li key={review._id} className="px-6 py-4">
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <p className="font-medium text-gray-900">{review.customer?.personalInfo?.fullName || 'Anonymous'}</p>
                                                        <div className="flex items-center mt-1">{renderStars(review.rating)}<span className="ml-2 text-sm text-gray-500">{review.rating}/5</span></div>
                                                        {review.comment && <p className="text-gray-600 mt-2">{review.comment}</p>}
                                                    </div>
                                                    <span className="text-sm text-gray-400">{formatDate(review.createdAt)}</span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white shadow sm:rounded-lg px-6 py-12 text-center text-gray-500">No reviews yet.</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
