import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AddFood() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        quantity: "",
        expiry_date: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const user = JSON.parse(
                localStorage.getItem("user") || "null"
            );

            if (!user) {
                throw new Error("Please login first.");
            }

            // Find the restaurant profile belonging to this user
            const restaurantsResponse = await api.get("/restaurants");

            const restaurants = restaurantsResponse.data.data || [];

            const restaurant = restaurants.find(
                (item) => Number(item.user_id) === Number(user.id)
            );

            if (!restaurant) {
                throw new Error(
                    "No restaurant profile found for this account."
                );
            }

            // Create food listing
            await api.post("/food-listings", {
                restaurant_id: restaurant.id,
                title: formData.title,
                description: formData.description,
                quantity: Number(formData.quantity),
                expiry_date: formData.expiry_date,
            });

            navigate("/food-listings");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to add food donation."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-6">
            <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-md p-8">

                <h1 className="text-3xl font-bold text-green-700 mb-2">
                    Add Food Donation
                </h1>

                <p className="text-gray-500 mb-8">
                    Share your surplus food with people in need.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="block font-medium mb-2">
                            Food Name
                        </label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter food name"
                            className="w-full border rounded-lg px-4 py-3"
                            required
                        />
                    </div>

                    <div>
                        <label className="block font-medium mb-2">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the food"
                            className="w-full border rounded-lg px-4 py-3"
                            rows="3"
                        />
                    </div>

                    <div>
                        <label className="block font-medium mb-2">
                            Quantity
                        </label>

                        <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            min="1"
                            step="1"
                            placeholder="Enter quantity"
                            className="w-full border rounded-lg px-4 py-3"
                            required
                        />
                    </div>

                    <div>
                        <label className="block font-medium mb-2">
                            Expiry Date
                        </label>

                        <input
                            type="date"
                            name="expiry_date"
                            value={formData.expiry_date}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-4 py-3"
                            required
                        />
                    </div>

                    {error && (
                        <p className="text-red-600 text-sm">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-700 text-white py-3 rounded-lg font-semibold hover:bg-green-800 disabled:opacity-50"
                    >
                        {loading ? "Adding..." : "Add Donation"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default AddFood;