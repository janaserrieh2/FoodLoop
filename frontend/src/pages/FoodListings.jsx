import { useEffect, useState } from "react";
import api from "../services/api";

function FoodListings() {
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchFoods = async () => {
            try {
                const response = await api.get("/food-listings");
                setFoods(response.data.data || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load food listings."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchFoods();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-6">
            <div className="max-w-7xl mx-auto">

                <h1 className="text-3xl font-bold text-green-700 mb-8">
                    Available Food Donations
                </h1>

                {loading && (
                    <p className="text-gray-600">Loading food listings...</p>
                )}

                {error && (
                    <p className="text-red-600">{error}</p>
                )}

                {!loading && !error && foods.length === 0 && (
                    <p className="text-gray-600">
                        No food donations available yet.
                    </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {foods.map((food) => (
                        <div
                            key={food.id}
                            className="bg-white rounded-xl shadow-sm p-6"
                        >
                            <h2 className="text-xl font-bold text-green-700 mb-3">
                                {food.title}
                            </h2>

                            <p className="text-gray-600 mb-2">
                                {food.description}
                            </p>

                            <p className="text-gray-700">
                                <strong>Quantity:</strong> {food.quantity}
                            </p>

                            <p className="text-gray-700">
                                <strong>Restaurant:</strong>{" "}
                                {food.restaurant_name || "Restaurant"}
                            </p>

                            <p className="text-gray-500 text-sm mt-3">
                                Expiry: {food.expiry_date || "Not specified"}
                            </p>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}

export default FoodListings;