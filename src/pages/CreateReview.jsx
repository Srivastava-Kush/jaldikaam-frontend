// CreateReview.jsx
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext"; // adjust path to your auth context
import api from '../services/api';

const CreateReview = ({ bookingId, onClose, onSuccess }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);

    // try common auth shapes
    const { user } = useAuth() || {};

    const authToken = localStorage.getItem('token');;
    console.log(user, authToken);


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!rating || rating < 1 || rating > 5) {
            alert("Please provide a rating between 1 and 5.");
            return;
        }

        try {
            setLoading(true);
            const payload = { bookingId, rating, comment };

            const headers = authToken
                ? { Authorization: `Bearer ${authToken}` }
                : {};



            const res = await api.post("/reviews", payload, { headers });

            // success
            if (onSuccess) onSuccess(res.data);
            alert("Review submitted successfully.");
            onClose?.();
        } catch (err) {
            console.error("Create review error:", err);
            const msg = err?.response?.data?.message || err.message || "Failed to submit review";
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-semibold mb-3">Leave a Review</h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Rating</label>
                        <div className="mt-1 flex items-center space-x-2">
                            <select
                                value={rating}
                                onChange={(e) => setRating(Number(e.target.value))}
                                className="border rounded px-2 py-1"
                                disabled={loading}
                            >
                                <option value={5}>5 - Excellent</option>
                                <option value={4}>4 - Very good</option>
                                <option value={3}>3 - Good</option>
                                <option value={2}>2 - Poor</option>
                                <option value={1}>1 - Terrible</option>
                            </select>
                            <div className="text-sm text-yellow-400 font-semibold">{rating} ★</div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Comment</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={4}
                            className="mt-1 block w-full border rounded p-2"
                            placeholder="Describe your experience (optional but recommended)"
                            disabled={loading}
                        />
                    </div>

                    <div className="flex justify-end space-x-2">
                        <button
                            type="button"
                            onClick={() => onClose?.()}
                            className="px-4 py-2 rounded border text-sm"
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="px-4 py-2 rounded bg-indigo-600 text-white text-sm hover:bg-indigo-700 disabled:opacity-60"
                            disabled={loading}
                        >
                            {loading ? "Submitting..." : "Submit Review"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateReview;