import React, { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="w-full bg-white border-b border-gray-200 px-4 py-3">
      <div className="container mx-auto flex items-center justify-between">
        {/* Logo */}
        <div className="font-bold text-xl">NearBuy</div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          {/* <a href="/" className="text-gray-600 hover:text-gray-900">
            Home Page
          </a> */}
          {/* <a href="/shop" className="text-gray-600 hover:text-gray-900">
            Shop Now
          </a> */}
          {/* <a href="/contact" className="text-gray-600 hover:text-gray-900">
            Contact Us
          </a> */}

          {/* More Options Dropdown */}
          {/* <div className="relative group">
            <button className="flex items-center text-gray-600 hover:text-gray-900">
              More Options <ChevronDown className="ml-1 h-4 w-4" />
            </button>
            <div className="absolute hidden group-hover:block mt-2 bg-white shadow-lg rounded-md py-2 w-40">
              <a
                href="#"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
              >
                Option 1
              </a>
              <a
                href="#"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
              >
                Option 2
              </a>
              <a
                href="#"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
              >
                Option 3
              </a>
            </div>
          </div> */}

          {/* Auth Buttons */}
          <button
            className="text-gray-600 hover:text-gray-900"
            onClick={() => {
              navigate("/login");
            }}
          >
            Login
          </button>
          <button
            className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800"
            onClick={() => {
              navigate("/signup");
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white border-b border-gray-200 md:hidden">
          <div className="flex flex-col space-y-4 p-4">
            <a href="/" className="text-gray-600 hover:text-gray-900">
              Home Page
            </a>
            <a href="/shop" className="text-gray-600 hover:text-gray-900">
              Shop Now
            </a>
            <a href="/contact" className="text-gray-600 hover:text-gray-900">
              Contact Us
            </a>
            <div>
              <button className="flex items-center text-gray-600 hover:text-gray-900">
                More Options <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              <div className="mt-2 space-y-1">
                <a
                  href="#"
                  className="block text-gray-600 hover:bg-gray-100 p-2 rounded"
                >
                  Retailers
                </a>
                <a
                  href="#"
                  className="block text-gray-600 hover:bg-gray-100 p-2 rounded"
                >
                  Help Center
                </a>
              </div>
            </div>
            <button className="text-left text-gray-600 hover:text-gray-900">
              Login
            </button>
            <button className="bg-black text-white hover:bg-gray-800 px-4 py-2 rounded">
              Sign Up
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
