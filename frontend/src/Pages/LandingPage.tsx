// LandingPage.tsx
import { useState, useEffect } from 'react';
import { Sparkles, FileText, Upload, Zap, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuthModal from '../components/ui/AuthPage';
import Footer from '../components/Footer';
import Header from "../components/Header";

export default function Landingpage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [open, setOpen] = useState(false);
  const [isLogin, setIsLogin] = useState(true);

  useEffect(() => {
    localStorage.clear();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 to-white">
      {/* Auth Modal */}
      <AuthModal 
        isOpen={open} 
        onClose={() => setOpen(false)} 
        initialMode={isLogin ? "login" : "signup"} 
      />

      <Header
        onLoginClick={() => {
          setIsLogin(true);
          setOpen(true);
        }}
        onSignupClick={() => {
          setIsLogin(false);
          setOpen(true);
        }}
      />

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col justify-start px-6 pt-40">
        <div className="max-w-5xl mx-auto text-center">

          <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full mb-8">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-900">AI-Powered Career Tools</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            Build. Optimize. Impress.
          </h1>

          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            Your AI partner for smarter career growth. Create stunning CVs, analyze your ATS score, and launch your portfolio—all in one place.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <button 
              className="bg-blue-900 text-white px-8 py-3 rounded-lg hover:bg-blue-800 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl"
              onClick={() => {
                setIsLogin(false);
                setOpen(true);
              }}
            >
              Start for Free
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <button
              onClick={() => {
                setIsLogin(true);
                setOpen(true);
              }}
              className="bg-white text-gray-700 px-8 py-3 rounded-lg border border-gray-300 hover:border-gray-400 transition-all flex items-center gap-2"
            >
              <Upload className="w-5 h-5" />
              Analyze My CV
            </button>
          </div>

          <div className="flex items-center justify-center gap-8 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
              Free forever plan
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 mb-4">
            Everything you need to succeed
          </h2>
          <p className="text-xl text-gray-600 text-center mb-16">
            Powerful AI tools designed to help you create, optimize, and showcase your professional brand.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Feature Card 1 */}
            <button
              onClick={() => {
                setIsLogin(true);
                setOpen(true);
              }}
              className="bg-linear-to-br from-slate-50 to-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl transition-shadow w-full text-left"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mb-3">Build Your CV</h3>

              <p className="text-gray-600">
                Choose from professionally designed templates and create a stunning CV in minutes with our intuitive builder.
              </p>
            </button>

            {/* Feature Card 2 */}
            <button
              onClick={() => {
                setIsLogin(true);
                setOpen(true);
              }}
              className="bg-linear-to-br from-slate-50 to-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl transition-shadow w-full text-left"
            >
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                <Upload className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Upload and Analyze</h3>
              <p className="text-gray-600">
                Upload your existing CV and get instant ATS score analysis with AI-driven improvement suggestions.
              </p>
            </button>

            {/* Feature Card 3 */}
            <button
              onClick={() => {
                setIsLogin(true);
                setOpen(true);
              }}
              className="bg-linear-to-br from-slate-50 to-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl transition-shadow w-full text-left"
            >
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Optimize</h3>
              <p className="text-gray-600">
                Get real-time recommendations to boost job compatibility and stand out to recruiters and hiring managers.
              </p>
            </button>

            {/* Feature Card 4 */}
            <button
              onClick={() => {
                setIsLogin(true);
                setOpen(true);
              }}
              className="bg-linear-to-br from-slate-50 to-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl transition-shadow w-full text-left"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Globe className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Create Your Portfolio</h3>
              <p className="text-gray-600">
                Instantly generate a beautiful personal portfolio website under your own custom domain.
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-40 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 mb-4">
            How it works
          </h2>
          <p className="text-xl text-gray-600 text-center mb-16">
            Four simple steps to transform your career presence
          </p>

          <div className="grid md:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="text-6xl font-bold text-slate-200 mb-4">01</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Choose Your Path</h3>
              <p className="text-gray-600">
                Start from scratch with our builder or upload your existing CV for instant analysis.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="text-6xl font-bold text-slate-200 mb-4">02</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Get AI Insights</h3>
              <p className="text-gray-600">
                Receive personalized recommendations and ATS score to understand how recruiters see your CV.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="text-6xl font-bold text-slate-200 mb-4">03</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Optimize & Polish</h3>
              <p className="text-gray-600">
                Apply AI-driven suggestions to improve your content, formatting, and keyword optimization.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow">
              <div className="text-6xl font-bold text-slate-200 mb-4">04</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Launch Your Brand</h3>
              <p className="text-gray-600">
                Export your CV and create a stunning portfolio website to showcase your work.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="pricing" className="py-30 px-6">
        <div className="max-w-4xl mx-auto bg-linear-to-br from-slate-100 to-blue-50 rounded-3xl p-12 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Ready to transform your career?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of professionals who have already elevated their career presence with Tellix.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              className="bg-blue-900 text-white px-8 py-3 rounded-lg hover:bg-blue-800 transition-all flex items-center gap-2 shadow-lg"
              onClick={() => {
                setIsLogin(false);
                setOpen(true);
              }}
            >
              Get Started Free
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <button className="bg-white text-gray-700 px-8 py-3 rounded-lg border border-gray-300 hover:border-gray-400 transition-all">
              View Pricing
            </button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}