import React from "react";
import { ArrowRight, MessageCircle, ShoppingBag, Zap } from "lucide-react";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";

// Reusable components
const Button = ({
  onClick = () => {},
  variant = "primary",
  children,
  className = "",
  ...props
}) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
      variant === "primary"
        ? "bg-black text-white hover:bg-gray-800 hover:scale-105"
        : "text-gray-600 hover:text-black"
    } ${className}`}
    {...props}
  >
    {children}
  </button>
);

const FeatureCard = ({ title, description, icon: Icon }) => (
  <div className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
    <div className="p-8 text-center">
      <div className="bg-gray-50 rounded-xl p-6 mb-6 inline-block">
        <Icon className="w-12 h-12 text-black" />
      </div>
      <h3 className="font-bold mb-4 text-2xl leading-tight">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  </div>
);

const Section = ({ className = "", children, ...props }) => (
  <section className={`py-16 md:py-24 ${className}`} {...props}>
    <div className="container mx-auto px-4">{children}</div>
  </section>
);

const Home = () => {
  const navigate = useNavigate();
  const features = [
    {
      icon: ShoppingBag,
      title: "Connect with a Strong Network of Retailers Near You",
      description:
        "Submit your product request and watch as retailers respond to your needs.",
    },
    {
      icon: MessageCircle,
      title: "Real-Time Chat for Product Details",
      description:
        "Communicate directly with retailers to ensure you get exactly what you want.",
    },
    {
      icon: Zap,
      title: "Seamless Process from Request to Purchase",
      description:
        "Our platform simplifies your shopping experience from start to finish.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <Section className="text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Connect with Retailers for Your Product Needs
          </h1>
          <p className="text-xl text-gray-600 mb-12 leading-relaxed">
            Welcome to our platform, where customers can easily request products
            and connect with local retailers. Join us today to streamline your
            shopping experience.
          </p>
          <div className="flex gap-6 justify-center mb-16">
            <Button
              onClick={() => {
                navigate("/signup");
              }}
            >
              Sign Up Now <ArrowRight className="inline ml-2 w-5 h-5" />
            </Button>
            <Button variant="secondary">Learn More</Button>
          </div>
          <div className="relative bg-gradient-to-b from-gray-50 to-gray-100 rounded-2xl h-[600px] shadow-lg">
      <img 
        src="/image1.jpg" 
        alt="Background" 
        className="absolute inset-0 w-full h-full object-cover rounded-2xl"
      />
    </div>
        </div>
      </Section>

      {/* Product Request Section */}
      <Section className="bg-gray-50">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-6 leading-tight">
              Easily Request Products from Local Retailers
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Our platform empowers customers to submit product requests
              effortlessly. Retailers in your area can respond, allowing for
              seamless communication.
            </p>
            <Button onClick={() => navigate("/signup")}>Get Started</Button>
          </div>
          <div className="relative bg-gradient-to-tr from-gray-100 to-gray-200 rounded-2xl h-96 shadow-lg overflow-hidden">
      <img 
        src="/image2.jpg"
        alt="Background Image"
        className="absolute inset-0 w-full h-full object-cover rounded-2xl"
      />
    </div>
        </div>
      </Section>

      {/* Features Section */}
      <Section>
        <h2 className="text-4xl font-bold text-center mb-16 leading-tight max-w-3xl mx-auto">
          Effortlessly Request Products from Local Retailers in Just a Few
          Clicks
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </Section>

      {/* Benefits Section */}
      <Section className="bg-gray-50">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-6 leading-tight">
              Discover the Ultimate Convenience for Customers and Retailers
              Alike
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed">
              Our platform streamlines the shopping experience, offering a wide
              variety of products at your fingertips. Enjoy seamless
              communication with retailers, ensuring you find exactly what you
              need with ease.
            </p>
          </div>
          <div className="relative bg-gradient-to-bl from-gray-100 to-gray-200 rounded-2xl h-96 shadow-lg overflow-hidden">
      <img 
        src="/image3.jpg"
        alt="Background Image"
        className="absolute inset-0 w-full h-full object-cover rounded-2xl"
      />
    </div>
        </div>
      </Section>

      {/* CTA Section */}
      <Section className="bg-black text-white text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold mb-6">Find Your Perfect Product</h2>
          <p className="text-xl mb-8 text-gray-300">
            Join our community and connect with retailers to fulfill your
            product requests effortlessly.
          </p>
          <div className="flex gap-6 justify-center">
            <Button
              onClick={() => {
                navigate("/signup");
              }}
              className="bg-black text-white"
            >
              Sign Up Now
            </Button>
            <Button
              variant="secondary"
              className="text-white hover:text-gray-300"
            >
              Learn More
            </Button>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default Home;
