import React from "react";
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaYoutube, FaGlobe } from "react-icons/fa";
import PareekHubLogo from "./PareekHubLogo";

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Logo & Description */}
        <div className="flex flex-col items-center md:items-start">
          <Link to="/" className="logo">
            <PareekHubLogo variant="light" size="md" />
          </Link>
          <p className="text-sm mt-3 text-gray-400 text-center md:text-left">
            Empowering learners with quality education anytime, anywhere.
          </p>
          <div className="mt-3 text-xs text-gray-400 space-y-1 text-center md:text-left">
            <p>
              📞{" "}
              <a href="tel:+917023350404" className="hover:text-blue-400 underline">
                +91 7023350404
              </a>
            </p>
            <p>
              ✉️{" "}
              <a href="mailto:ankitpareek2005@gmail.com" className="hover:text-blue-400 underline">
                ankitpareek2005@gmail.com
              </a>
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="text-center md:text-left">
          <h3 className="font-semibold text-lg text-white">Quick Links</h3>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/courses" className="hover:text-blue-400 transition duration-300">
                📚 Courses
              </Link>
            </li>
            <li>
              <Link to="/exams" className="hover:text-blue-400 transition duration-300">
                📝 Exams
              </Link>
            </li>
            <li>
              <Link to="/payments" className="hover:text-blue-400 transition duration-300">
                💳 Payments
              </Link>
            </li>
            <li>
              <Link to="/about-us" className="hover:text-blue-400 transition duration-300">
                ℹ️ About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-blue-400 transition duration-300">
                ✉️ Contact
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-blue-400 transition duration-300">
                ❓ FAQ
              </Link>
            </li>
          </ul>
        </div>

        {/* Social Media */}
        <div className="text-center md:text-left">
          <h3 className="font-semibold text-lg text-white">Connect & Source</h3>
          <div className="flex justify-center md:justify-start space-x-4 mt-3">
            <a
              href="https://github.com/ankitpareek4955/Learning-Management-System"
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub Repository"
              className="hover:text-white transition duration-300"
            >
              <FaGithub size={28} />
            </a>
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn"
              className="hover:text-blue-500 transition duration-300"
            >
              <FaLinkedin size={28} />
            </a>
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              title="YouTube Courses"
              className="hover:text-red-500 transition duration-300"
            >
              <FaYoutube size={28} />
            </a>
            <Link
              to="/courses"
              title="Explore Courses"
              className="hover:text-blue-400 transition duration-300"
            >
              <FaGlobe size={28} />
            </Link>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="text-center text-sm mt-8 border-t border-gray-700 pt-4">
        &copy; {new Date().getFullYear()} <span className="text-blue-400 font-semibold">PareekHub</span>. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
