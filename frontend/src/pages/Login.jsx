function Login() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6 py-12">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8">

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-green-700">
                        Welcome Back!
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Login to your FoodLoop account
                    </p>
                </div>

                <form className="space-y-5">
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-600"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-600"
                            required
                        />
                    </div>

                    <button
                        type="button"
                        className="w-full bg-green-700 text-white py-3 rounded-lg font-semibold hover:bg-green-800 transition"
                    >
                        Login
                    </button>
                </form>

                <p className="text-center text-gray-600 mt-6">
                    Don't have an account?{" "}
                    <a href="/signup" className="text-green-700 font-semibold">
                        Sign Up
                    </a>
                </p>

            </div>
        </div>
    );
}

export default Login;