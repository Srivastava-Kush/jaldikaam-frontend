// AddService.jsx
import { useState, useEffect } from 'react'; // ADDED: useEffect
import { useNavigate, useParams } from 'react-router-dom'; // ADDED: useParams
import api from '../services/api';
import toast from 'react-hot-toast';

const AddService = () => {
    const navigate = useNavigate();
    const { id } = useParams(); // ADDED: route param for edit mode
    const isEdit = Boolean(id); // ADDED: boolean flag for edit vs create

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        baseRatePerHour: '',
        images: []
    });

    // Availability State
    const [startHour, setStartHour] = useState('9');
    const [endHour, setEndHour] = useState('17');
    const [uploading, setUploading] = useState(false);

    // Fetch user working hours on mount
    useEffect(() => { // ADDED: useEffect to fetch profile + service (if editing)
        const fetchProfile = async () => {
            try {
                const { data } = await api.get('/auth/me');
                if (data.professionalDetails?.workingHours) {
                    setStartHour(data.professionalDetails.workingHours.startHour || '9');
                    setEndHour(data.professionalDetails.workingHours.endHour || '17');
                }
            } catch (error) {
                console.error("Failed to fetch profile", error);
            }
        };

        const fetchService = async () => { // ADDED: fetch service when editing
            if (!isEdit) return;
            try {
                const { data } = await api.get(`/services/${id}`);
                setFormData(prev => ({
                    ...prev,
                    title: data.title || '',
                    description: data.description || '',
                    category: data.category || '',
                    baseRatePerHour: data.baseRatePerHour ?? '',
                    images: Array.isArray(data.images) ? data.images : []
                }));
                // If service has availability overrides in future, handle those here.
            } catch (error) {
                console.error("Failed to fetch service for editing", error);
                toast.error("Failed to load service for editing");
            }
        };

        fetchProfile();
        fetchService();
    }, [id]); // ADDED: re-run if id changes

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length + formData.images.length > 5) {
            toast.error("You can only upload up to 5 images.");
            return;
        }

        setUploading(true);
        const uploadedUrls = [];

        // REPLACE THESE WITH YOUR ACTUAL CLOUDINARY CREDENTIALS
        const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
        const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

        try {
            for (const file of files) {
                const data = new FormData();
                data.append("file", file);
                data.append("upload_preset", UPLOAD_PRESET);
                data.append("cloud_name", CLOUD_NAME);

                // Check if credentials are set (mock check)
                if (CLOUD_NAME === "your_cloud_name") {
                    // Fallback for demo if no credentials
                    console.warn("Cloudinary credentials not set. Using fake URL.");
                    uploadedUrls.push(URL.createObjectURL(file));
                    continue;
                }

                const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
                    method: "POST",
                    body: data
                });

                const fileData = await res.json();
                if (fileData.secure_url) {
                    uploadedUrls.push(fileData.secure_url);
                }
            }

            setFormData(prev => ({
                ...prev,
                images: [...prev.images, ...uploadedUrls]
            }));
            toast.success("Images uploaded!");
        } catch (error) {
            console.error("Upload failed", error);
            toast.error("Image upload failed. Please check console/credentials.");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => { // ADDED: unified create/update submit handler
        e.preventDefault();
        try {
            // 1. Update Profile with Working Hours
            await api.post('/auth/profile', {
                professionalDetails: {
                    workingHours: {
                        startHour: parseInt(startHour),
                        endHour: parseInt(endHour)
                    }
                }
            });

            // 2. Create or Update Service
            if (isEdit) {
                // Update existing service
                await api.put(`/services/${id}`, {
                    ...formData,
                    baseRatePerHour: Number(formData.baseRatePerHour)
                });
                toast.success('Service updated & Availability updated!');
            } else {
                // Create new service
                await api.post('/services', {
                    ...formData,
                    baseRatePerHour: Number(formData.baseRatePerHour)
                });
                toast.success('Service created & Availability updated!');
            }

            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || (isEdit ? 'Failed to update service' : 'Failed to create service'));
        }
    };

    const categories = [
        "Plumbing", "Electrical", "Cleaning", "Carpentry",
        "Painting", "Appliance Repair", "Beauty & Grooming", "Moving Services"
    ];

    return (
        <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            {/* ADDED: dynamic page heading */}
            <h1 className="text-3xl font-bold text-gray-900 mb-8">
                {isEdit ? 'Edit Service' : 'Add New Service'}
            </h1>

            <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Service Title</label>
                        <input
                            type="text"
                            name="title"
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={formData.title}
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Category</label>
                        <select
                            name="category"
                            required
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            <option value="">Select a category</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Base Rate (₹/hr)</label>
                        <input
                            type="number"
                            name="baseRatePerHour"
                            required
                            min="0"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={formData.baseRatePerHour}
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            name="description"
                            rows={4}
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Working Hours Selection */}
                    <div className="border-t border-gray-200 pt-6">
                        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Availability (Working Hours)</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Start Time</label>
                                <select
                                    value={startHour}
                                    onChange={(e) => setStartHour(e.target.value)}
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                >
                                    {[...Array(24).keys()].map(hour => (
                                        <option key={hour} value={hour}>{hour}:00</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">End Time</label>
                                <select
                                    value={endHour}
                                    onChange={(e) => setEndHour(e.target.value)}
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                >
                                    {[...Array(24).keys()].map(hour => (
                                        <option key={hour} value={hour}>{hour}:00</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <p className="mt-2 text-sm text-gray-500">Bookings can only be made within this window.</p>
                    </div>

                    {/* Image Upload */}
                    <div className="border-t border-gray-200 pt-6">
                        <label className="block text-sm font-medium text-gray-700">Service Images (Max 5)</label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-indigo-500 transition cursor-pointer relative">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                disabled={uploading}
                            />
                            <div className="space-y-1 text-center">
                                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <div className="flex text-sm text-gray-600 justify-center">
                                    <span className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                                        <span>{uploading ? "Uploading..." : "Upload files"}</span>
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                            </div>
                        </div>

                        {/* Image Previews */}
                        {formData.images.length > 0 && (
                            <div className="mt-4 grid grid-cols-5 gap-4">
                                {formData.images.map((url, index) => (
                                    <div key={index} className="relative">
                                        <img src={url} alt="Preview" className="h-20 w-20 object-cover rounded-md" />
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }))}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                                        >
                                            X
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 mr-3"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={uploading}
                            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
                        >
                            {uploading ? 'Uploading...' : (isEdit ? 'Update Service' : 'Create Service')} {/* ADDED: dynamic button text */}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddService;