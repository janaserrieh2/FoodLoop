function RestaurantDashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">

                <div className="bg-green-700 text-white rounded-2xl p-8 mb-8">
                    <h1 className="text-3xl font-bold mb-2">
                        Restaurant Dashboard
                    </h1>

                    <p className="text-green-100">
                        Welcome back, {user?.name || "Restaurant"}!
                    </p>

                    <p className="text-green-100 mt-2">
                        Manage your food donations and help reduce food waste.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-green-700 mb-3">
                            Food Listings
                        </h2>
                        <p className="text-gray-600 mb-4">
                            View and manage your food donations.
                        </p>
                        <a
                            href="/food-listings"
                            className="text-green-700 font-semibold hover:underline"
                        >
                            View Listings
                        </a>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-green-700 mb-3">
                            Add Food
                        </h2>
                        <p className="text-gray-600 mb-4">
                            Share your available surplus food.
                        </p>
                        <a
                            href="/add-food"
                            className="text-green-700 font-semibold hover:underline"
                        >
                            Add New Food
                        </a>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-green-700 mb-3">
                            Reservations
                        </h2>
                        <p className="text-gray-600 mb-4">
                            Follow reservation requests from NGOs.
                        </p>
                        <p className="text-gray-500 text-sm">
                            Reservation management coming next.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default RestaurantDashboard;