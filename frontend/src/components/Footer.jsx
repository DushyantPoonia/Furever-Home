import { Link } from 'react-router-dom'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gradient-to-br from-primary via-primary to-accent text-white mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-bold mb-4">🐾 Petttttpt</h3>
            <p className="text-white text-opacity-90">
              Your trusted pet adoption platform. Find your perfect companion today.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-white text-opacity-80 hover:text-opacity-100 transition-all duration-300">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/browse-pets" className="text-white text-opacity-80 hover:text-opacity-100 transition-all duration-300">
                  Browse Pets
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-white text-opacity-80 hover:text-opacity-100 transition-all duration-300">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* For Adopters */}
          <div>
            <h4 className="text-lg font-semibold mb-4">For Adopters</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/browse-pets" className="text-white text-opacity-80 hover:text-opacity-100 transition-all duration-300">
                  Browse Pets
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-white text-opacity-80 hover:text-opacity-100 transition-all duration-300">
                  Create Account
                </Link>
              </li>
              <li>
                <a href="#" className="text-white text-opacity-80 hover:text-opacity-100 transition-all duration-300">
                  Adoption Guide
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact</h4>
            <ul className="space-y-2">
              <li className="text-white text-opacity-90">📧 info@petttttpt.com</li>
              <li className="text-white text-opacity-90">📱 (555) 123-4567</li>
              <li className="text-white text-opacity-90">🕐 9AM - 6PM EST</li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white border-opacity-20 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-white text-opacity-80 text-sm">
              &copy; {currentYear} Petttttpt. All rights reserved.
            </p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="#" className="text-white text-opacity-80 hover:text-opacity-100 text-sm transition-all duration-300">
                Privacy Policy
              </a>
              <a href="#" className="text-white text-opacity-80 hover:text-opacity-100 text-sm transition-all duration-300">
                Terms of Service
              </a>
              <a href="#" className="text-white text-opacity-80 hover:text-opacity-100 text-sm transition-all duration-300">
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
