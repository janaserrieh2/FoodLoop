function VolunteerDashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">

                <div className="bg-green-700 text-white rounded-2xl p-8 mb-8">
                    <h1 className="text-3xl font-bold mb-2">
                        Volunteer Dashboard
                    </h1>

                    <p className="text-green-100">
                        Welcome back, {user?.name || "Volunteer"}!
                    </p>

                    <p className="text-green-100 mt-2">
                        Help deliver food donations to people in need.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-green-700 mb-3">
                            Available Deliveries
                        </h2>

                        <p className="text-gray-600 mb-4">
                            Find available food deliveries that need volunteers.
                        </p>

                        <p className="text-gray-500 text-sm">
                            Delivery management coming next.
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-green-700 mb-3">
                            My Deliveries
                        </h2>

                        <p className="text-gray-600 mb-4">
                            Track the deliveries assigned to you.
                        </p>

                        <p className="text-gray-500 text-sm">
                            Delivery tracking coming next.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default VolunteerDashboard;