import { useEffect, useState } from "react";
import { Sparkles, Menu, X } from "lucide-react";

type HeaderProps = {
  onLoginClick: () => void;
  onSignupClick: () => void;
};

export default function Header({ onLoginClick, onSignupClick }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white shadow-md" : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left section: Logo + Navigation */}
          <div className="flex items-center gap-12">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer select-none">
              <div className="w-10 h-10 bg-blue-900 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Tellix</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a
                href="#features"
                className="text-gray-600 hover:text-gray-900 transition-colors cursor-pointer font-medium"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="text-gray-600 hover:text-gray-900 transition-colors cursor-pointer font-medium"
              >
                How it Works
              </a>
              <a
                href="#pricing"
                className="text-gray-600 hover:text-gray-900 transition-colors cursor-pointer font-medium"
              >
                Pricing
              </a>
            </div>
          </div>

          {/* Right section: CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <button
              className="text-gray-700 hover:text-gray-900 transition-colors cursor-pointer font-medium px-4 py-2"
              onClick={onLoginClick}
            >
              Sign In
            </button>
            <button
              className="bg-blue-900 text-white px-6 py-2.5 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer font-medium shadow-sm hover:shadow-md"
              onClick={onSignupClick}
            >
              Get Started
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden cursor-pointer"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 space-y-3">
            <a
              href="#features"
              className="block text-gray-600 hover:text-gray-900 cursor-pointer font-medium"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="block text-gray-600 hover:text-gray-900 cursor-pointer font-medium"
            >
              How it Works
            </a>
            <a
              href="#pricing"
              className="block text-gray-600 hover:text-gray-900 cursor-pointer font-medium"
            >
              Pricing
            </a>
            <button
              className="block w-full text-left text-gray-700 hover:text-gray-900 cursor-pointer font-medium py-2"
              onClick={onLoginClick}
            >
              Sign In
            </button>
            <button
              className="block w-full bg-blue-900 text-white px-6 py-2 rounded-lg hover:bg-blue-800 cursor-pointer font-medium"
              onClick={onSignupClick}
            >
              Get Started
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
//--------------------------------------
