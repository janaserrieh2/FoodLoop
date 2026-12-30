import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EditFood() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        quantity: "",
        expiry_date: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchFood = async () => {
            try {
                const response = await api.get("/food-listings");
                const foods = response.data.data || [];

                const food = foods.find(
                    (item) => Number(item.id) === Number(id)
                );

                if (!food) {
                    throw new Error("Food donation not found.");
                }

                setFormData({
                    title: food.title || "",
                    description: food.description || "",
                    quantity: food.quantity || "",
                    expiry_date: food.expiry_date
                        ? String(food.expiry_date).slice(0, 10)
                        : "",
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Failed to load food donation."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchFood();
    }, [id]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSaving(true);

        try {
            await api.put(`/food-listings/${id}`, {
                title: formData.title,
                description: formData.description,
                quantity: Number(formData.quantity),
                expiry_date: formData.expiry_date,
            });

            navigate("/food-listings");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update food donation."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading food donation...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-6">
            <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-md p-8">

                <h1 className="text-3xl font-bold text-green-700 mb-2">
                    Edit Food Donation
                </h1>

                <p className="text-gray-500 mb-8">
                    Update your food donation details.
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
                        disabled={saving}
                        className="w-full bg-green-700 text-white py-3 rounded-lg font-semibold hover:bg-green-800 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/food-listings")}
                        className="w-full border border-gray-300 py-3 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>

                </form>
            </div>
        </div>
    );
}

export default EditFood;