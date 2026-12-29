function Navbar() {
    return (
        <nav className="bg-white shadow-sm">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                <a href="/" className="text-2xl font-bold text-green-700">
                    FoodLoop
                </a>

                <div className="flex items-center gap-6">
                    <a href="/" className="text-gray-700 hover:text-green-700">
                        Home
                    </a>

                    <a href="#how-it-works" className="text-gray-700 hover:text-green-700">
                        How It Works
                    </a>

                    <a href="#our-mission" className="text-gray-700 hover:text-green-700">
                        Our Mission
                    </a>

                    <a
                        href="/login"
                        className="text-green-700 font-semibold hover:text-green-800"
                    >
                        Login
                    </a>

                    <a
                        href="/signup"
                        className="bg-green-700 text-white px-5 py-2 rounded-lg hover:bg-green-800"
                    >
                        Get Started
                    </a>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;