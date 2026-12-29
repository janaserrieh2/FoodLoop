function Home() {
    return (
        <>
            {/* Hero Section */}
            <section className="bg-green-700 text-white py-24">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <div className="text-6xl mb-6">🥗</div>

                    <h1 className="text-4xl md:text-6xl font-bold mb-6">
                        Saving Food, Sharing Hope.
                    </h1>

                    <p className="text-lg md:text-xl text-green-100 max-w-2xl mx-auto mb-8">
                        FoodLoop connects restaurants with NGOs and volunteers
                        to reduce food waste and help communities in need.
                    </p>

                    <div className="flex justify-center gap-4 flex-wrap">
                        <a
                            href="/signup"
                            className="bg-white text-green-700 px-7 py-3 rounded-lg font-semibold hover:bg-gray-100"
                        >
                            Get Started
                        </a>

                        <a
                            href="#how-it-works"
                            className="border border-white px-7 py-3 rounded-lg font-semibold hover:bg-green-600"
                        >
                            Learn More
                        </a>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-6">
                    <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
                        How It Works
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                            <div className="text-4xl mb-4">🍽️</div>
                            <h3 className="text-xl font-bold text-green-700 mb-3">
                                Restaurants
                            </h3>
                            <p className="text-gray-600">
                                Share surplus food instead of throwing it away.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                            <div className="text-4xl mb-4">🤝</div>
                            <h3 className="text-xl font-bold text-green-700 mb-3">
                                NGOs
                            </h3>
                            <p className="text-gray-600">
                                Find and reserve available food donations for people in need.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                            <div className="text-4xl mb-4">🚚</div>
                            <h3 className="text-xl font-bold text-green-700 mb-3">
                                Volunteers
                            </h3>
                            <p className="text-gray-600">
                                Help deliver food donations to the communities that need them.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Our Mission */}
            <section id="our-mission" className="py-20 bg-white">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <h2 className="text-3xl font-bold text-gray-800 mb-6">
                        Our Mission
                    </h2>

                    <p className="text-lg text-gray-600 leading-8">
                        Our mission is to reduce food waste and build a stronger,
                        more caring community by connecting restaurants, NGOs,
                        and volunteers through one simple platform.
                    </p>
                </div>
            </section>
        </>
    );
}

export default Home;