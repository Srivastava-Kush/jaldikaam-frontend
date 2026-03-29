import { Link } from "react-router-dom";
import { ArrowRight, Star, Shield, Clock } from "lucide-react";
import MarqueeBanner from "../components/MarqueeBanner";

const marqueeMessages = [
  "Now available in Prayagraj and Lucknow!",
  " Book trusted professionals instantly.",
  "Prayagraj residents get prioritized same-day slots—service you can trust.",
  "Lucknow homes can now rely on vetted electricians, plumbers, and cleaners.",
];

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
            Expert Services at Your{" "}
            <span className="text-yellow-300">Doorstep</span>
          </h1>
          <p className="text-lg md:text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
            Find trusted professionals for cleaning, repairs, grooming, and
            more. Fast, reliable, and secure.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/services"
              className="bg-white text-indigo-600 px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition flex items-center justify-center"
            >
              Book a Service <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              to="/register?role=professional"
              className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-full font-bold hover:bg-white/10 transition"
            >
              Join as a Professional
            </Link>
          </div>
        </div>
      </section>
      <MarqueeBanner messages={marqueeMessages} />
      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">
              Why Choose JaldiKaam?
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Star className="h-8 w-8 text-yellow-500" />}
              title="Top Rated Professionals"
              description="All our service providers are vetted and rated by customers like you."
            />
            <FeatureCard
              icon={<Shield className="h-8 w-8 text-green-500" />}
              title="Secure & Safe"
              description="Your safety is our priority. We ensure secure transactions and verified profiles."
            />
            <FeatureCard
              icon={<Clock className="h-8 w-8 text-blue-500" />}
              title="On-Time Service"
              description="We respect your time. Book slots that work for you and get timely service."
            />
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
    <div className="mb-4 bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">
      {title}
    </h3>
    <p className="text-gray-600 text-center">{description}</p>
  </div>
);

export default Home;
