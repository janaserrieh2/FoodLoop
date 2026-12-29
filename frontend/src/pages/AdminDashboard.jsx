function AdminDashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">

                <div className="bg-gray-900 text-white rounded-2xl p-8 mb-8">
                    <h1 className="text-3xl font-bold mb-2">
                        Admin Dashboard
                    </h1>

                    <p className="text-gray-300">
                        Welcome back, {user?.name || "Admin"}!
                    </p>

                    <p className="text-gray-300 mt-2">
                        Monitor and manage the FoodLoop platform.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-green-700 mb-3">
                            Users
                        </h2>

                        <p className="text-gray-600 mb-4">
                            View and manage registered users.
                        </p>

                        <p className="text-gray-500 text-sm">
                            User management coming next.
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-green-700 mb-3">
                            Food Listings
                        </h2>

                        <p className="text-gray-600 mb-4">
                            Monitor food donations across the platform.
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
                            Statistics
                        </h2>

                        <p className="text-gray-600 mb-4">
                            Monitor FoodLoop activity and performance.
                        </p>

                        <p className="text-gray-500 text-sm">
                            Statistics coming next.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;