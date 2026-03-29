import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, CheckCircle, XCircle, AlertTriangle, ShieldCheck, CreditCard, User, Settings } from 'lucide-react';
import toast from 'react-hot-toast';
import CreateReview from './CreateReview';
import { Link } from 'react-router-dom';

// adjust path
const UserProfile = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [payingBookingId, setPayingBookingId] = useState(null);



    // ... inside component render:
    const [showReviewModal, setShowReviewModal] = useState(false);

    const handleReviewSuccess = (newReview) => {

        fetchBookings();
        console.log("New review created:", newReview);

    };

    const fetchBookings = async () => {
        try {
            const response = await api.get('/bookings');
            setBookings(response.data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancel = async (id) => {
        if (window.confirm("Are you sure you want to cancel this booking?")) {
            try {
                await api.put(`/bookings/${id}/cancel`);
                toast.success("Booking cancelled");
                fetchBookings();
            } catch (error) {
                toast.error(error.response?.data?.message || "Failed to cancel booking");
            }
        }
    };

    const handlePayment = async (bookingId, type) => {
        try {
            setPayingBookingId(bookingId);
            console.log("Booking ID:", bookingId);
            console.log("Payment type:", type);

            // 1. Create Razorpay order
            const orderRes = await api.post('/payments/create-order', { bookingId, type });
            console.log("Order response:", orderRes.data);
            const { orderId, amount, currency, key, paymentId } = orderRes.data;

            // 2. Open Razorpay checkout
            const options = {
                key,
                amount,
                currency,
                name: 'JaldiKaam',
                description: type === 'advance' ? 'Advance Payment (20%)' : 'Remaining Payment (80%)',
                order_id: orderId,
                handler: async function (response) {
                    try {
                        // 3. Verify payment on backend
                        await api.post('/payments/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            paymentId
                        });
                        toast.success('Payment successful!');
                        fetchBookings();
                    } catch (err) {
                        toast.error('Payment verification failed');
                    } finally {
                        setPayingBookingId(null);
                    }
                },
                modal: {
                    ondismiss: () => setPayingBookingId(null)
                },
                prefill: {
                    email: user.email,
                    name: user.personalInfo?.fullName || ''
                },
                theme: {
                    color: '#4F46E5'
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            setPayingBookingId(null);
            toast.error(error.response?.data?.message || 'Failed to initiate payment');
        }
    };

    // Status badge color mapping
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
            final_payment_paid: 'Final Payment Made',
            verified: 'Verified',
            cancelled: 'Cancelled',
            rejected: 'Rejected',
            expired: 'Expired'
        };
        return map[status] || status;
    };

    // Render booking action area based on status (customer view)
    const renderBookingActions = (booking) => {
        const isPaying = payingBookingId === booking._id;

        switch (booking.status) {
            case 'accepted':
                return (
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={() => handlePayment(booking._id, 'advance')}
                            disabled={isPaying}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <CreditCard className="h-4 w-4 mr-2" />
                            {isPaying ? 'Processing...' : `Pay Advance ₹${booking.advanceAmount || (booking.totalAmount * 0.2)}`}
                        </button>
                        <button
                            onClick={() => handleCancel(booking._id)}
                            className="inline-flex items-center px-3 py-2 border border-red-300 rounded-md text-sm font-medium text-red-700 bg-white hover:bg-red-50"
                        >
                            Cancel
                        </button>
                    </div>
                );

            case 'advance_paid':
                return (
                    <div className="flex items-center space-x-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="text-sm font-medium text-green-700">Advance Paid ✅</span>
                    </div>
                );

            case 'completed':
                return (
                    <div className="space-y-2">
                        <p className="text-sm text-orange-700 font-medium">Please pay remaining 80%</p>
                        <button
                            onClick={() => handlePayment(booking._id, 'remaining')}
                            disabled={isPaying}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <CreditCard className="h-4 w-4 mr-2" />
                            {isPaying ? 'Processing...' : `Pay Remaining ₹${booking.remainingAmount || (booking.totalAmount * 0.8)}`}
                        </button>
                    </div>
                );

            case 'final_payment_paid':
                return (
                    <div className="flex items-center space-x-2">
                        <Clock className="h-5 w-5 text-purple-500 animate-pulse" />
                        <span className="text-sm font-medium text-purple-700">Full Payment Made. Waiting for Professional Verification.</span>
                    </div>
                );

            case 'verified':
                return (
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => setShowReviewModal(true)}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Leave a Review
                        </button>

                        <ShieldCheck className="h-5 w-5 text-green-600" />
                        <span className="text-sm font-semibold text-green-700">Verified ✅</span>

                        {showReviewModal && (
                            <CreateReview
                                bookingId={booking._id}            // ensure booking._id is correct variable
                                onClose={() => setShowReviewModal(false)}
                                onSuccess={(r) => {
                                    handleReviewSuccess(r);
                                    setShowReviewModal(false);
                                }}
                            />
                        )}
                    </div>

                );

            case 'cancelled':
                return (
                    <div className="flex items-center space-x-2">
                        <XCircle className="h-5 w-5 text-red-500" />
                        <span className="text-sm text-red-700">Booking cancelled by professional. Refund will be processed soon.</span>
                    </div>
                );

            case 'expired':
                return (
                    <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                            <AlertTriangle className="h-5 w-5 text-gray-500" />
                            <span className="text-sm font-semibold text-red-600">Expired</span>
                        </div>
                        {(booking.advanceAmount && booking.advanceAmount > 0) && (
                            <p className="text-sm text-orange-600">Advance Refunding...</p>
                        )}
                    </div>
                );

            case 'pending':
                return (
                    <button
                        onClick={() => handleCancel(booking._id)}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none"
                    >
                        Cancel
                    </button>
                );

            default:
                return null;
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <>
            <div className="bg-gray-50 min-h-screen py-10">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

                    {/* ================= PROFILE CARD ================= */}
                    <div className="bg-white shadow-lg rounded-2xl overflow-hidden">

                        {/* Header */}
                        <div className="px-8 py-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900">
                                    User Profile
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Personal details and account information
                                </p>
                            </div>

                            <Link
                                to="/settings"
                                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-md"
                            >
                                <Settings className="h-4 w-4 mr-2" />
                                Edit Profile
                            </Link>
                        </div>

                        {/* Profile Info */}
                        <div className="px-8 py-8">

                            {/* Avatar + Name */}
                            <div className="flex flex-col md:flex-row md:items-center gap-6 mb-8">

                                <div className="relative h-28 w-28">
                                    {user.personalInfo?.profileImage ? (
                                        <img
                                            src={user.personalInfo.profileImage}
                                            alt="Profile"
                                            className="h-full w-full rounded-full object-cover border-4 border-indigo-200 shadow-md"
                                        />
                                    ) : (
                                        <div className="h-full w-full rounded-full bg-indigo-100 flex items-center justify-center border-4 border-indigo-200 shadow-md">
                                            <User className="h-12 w-12 text-indigo-600" />
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        {user.personalInfo?.fullName || "Not Provided"}
                                    </h2>
                                    <p className="text-gray-500 text-sm mt-1">
                                        {user.email}
                                    </p>
                                </div>

                            </div>

                            {/* Divider */}
                            <div className="border-t border-gray-100 pt-6">

                                {/* Details Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                    <div className="bg-gray-50 rounded-xl p-4">
                                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Full Name
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-gray-900">
                                            {user.personalInfo?.fullName || "Not Provided"}
                                        </p>
                                    </div>

                                    <div className="bg-gray-50 rounded-xl p-4">
                                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Email Address
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-gray-900">
                                            {user.email}
                                        </p>
                                    </div>

                                </div>
                            </div>

                        </div>
                    </div>


                    {/* ================= BOOKINGS SECTION ================= */}
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">
                                My Bookings
                            </h2>
                        </div>

                        {bookings.length > 0 ? (
                            <div className="space-y-5">
                                {bookings.map((booking) => (
                                    <div
                                        key={booking._id}
                                        className="bg-white rounded-2xl shadow-md hover:shadow-lg transition p-6"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">

                                            {/* Booking Info */}
                                            <div className="flex-1">

                                                <h3 className="text-lg font-semibold text-gray-900">
                                                    {booking.service?.title}
                                                </h3>

                                                <div className="mt-3 flex flex-wrap items-center text-sm text-gray-500 gap-4">
                                                    <div className="flex items-center">
                                                        <Calendar className="h-4 w-4 mr-1.5 text-gray-400" />
                                                        {new Date(booking.startTime).toLocaleDateString()}
                                                    </div>

                                                    <div className="flex items-center">
                                                        <Clock className="h-4 w-4 mr-1.5 text-gray-400" />
                                                        {new Date(booking.startTime).toLocaleTimeString([], {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })} -{" "}
                                                        {new Date(booking.endTime).toLocaleTimeString([], {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </div>
                                                </div>

                                                <div className="mt-4 flex items-center gap-4">
                                                    <span
                                                        className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadge(
                                                            booking.status
                                                        )}`}
                                                    >
                                                        {getStatusLabel(booking.status)}
                                                    </span>

                                                    <span className="text-sm font-semibold text-gray-900">
                                                        ₹{booking.totalAmount}
                                                    </span>
                                                </div>

                                            </div>

                                            {/* Actions */}
                                            <div className="flex-shrink-0">
                                                {renderBookingActions(booking)}
                                            </div>

                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl shadow-md p-10 text-center">
                                <p className="text-gray-500 text-sm">
                                    You haven’t made any bookings yet.
                                </p>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </>
    );
};

export default UserProfile;
