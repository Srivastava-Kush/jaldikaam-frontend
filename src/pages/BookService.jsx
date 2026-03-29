import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const BookService = () => {
    const { serviceId } = useParams();
    const navigate = useNavigate();
    const [service, setService] = useState(null);
    const [startTime, setStartTime] = useState('');
    const [duration, setDuration] = useState(1);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchService = async () => {
            try {
                const response = await api.get(`/services/${serviceId}`);
                setService(response.data);
            } catch (error) {
                toast.error("Failed to load service details");
                navigate('/services');
            } finally {
                setLoading(false);
            }
        };
        fetchService();
    }, [serviceId, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const start = new Date(startTime);
            const end = new Date(start.getTime() + duration * 60 * 60 * 1000);

            await api.post('/bookings', {
                serviceId,
                startTime: start.toISOString(),
                endTime: end.toISOString()
            });

            toast.success('Booking request sent successfully!');
            navigate('/profile');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Booking failed');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!service) return <div>Service not found</div>;

    const { workingHours } = service.professional?.professionalDetails || { workingHours: { startHour: 9, endHour: 17 } };

    return (
        <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 bg-indigo-50">
                    <h3 className="text-lg leading-6 font-medium text-indigo-900">
                        Book Service
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-indigo-700">
                        {service.title} by {service.professional?.personalInfo?.fullName}
                    </p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                    <div className="mb-4 text-sm text-gray-500 bg-yellow-50 p-3 rounded-md border border-yellow-200">
                        <p><strong>Note:</strong> Professional works between {workingHours?.startHour}:00 and {workingHours?.endHour}:00.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Start Time</label>
                            <input
                                type="datetime-local"
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Duration (Hours)</label>
                            <select
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                value={duration}
                                onChange={(e) => setDuration(Number(e.target.value))}
                            >
                                <option value="1">1 Hour</option>
                                <option value="2">2 Hours</option>
                                <option value="3">3 Hours</option>
                                <option value="4">4 Hours</option>
                            </select>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-md">
                            <div className="flex justify-between text-sm font-medium text-gray-900">
                                <p>Rate per hour</p>
                                <p>₹{service.baseRatePerHour}</p>
                            </div>
                            <div className="flex justify-between text-sm font-medium text-gray-900 mt-2">
                                <p>Total Amount</p>
                                <p>₹{service.baseRatePerHour * duration}</p>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 mr-3"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Confirm Booking
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BookService;
