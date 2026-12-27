// HomePage.tsx
import { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Zap, 
  Globe, 
  Search,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import DashboardHeader from '../components/Dashboardheader';

type ColorKey = 'blue' | 'slate' | 'purple' | 'teal' | 'yellow';

interface Feature {
  title: string;
  description: string;
  icon: typeof FileText;
  color: ColorKey;
  link: string;
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');

  const features: Feature[] = [
    {
      title: 'CV Builder',
      description: 'Create professional CVs with AI-powered templates and real-time suggestions.',
      icon: FileText,
      color: 'blue',
      link: '/build-cv'
    },
    {
      title: 'Portfolio Builder',
      description: 'Generate a stunning personal portfolio website under your custom domain.',
      icon: Globe,
      color: 'purple',
      link: '/portfolio-generation'
    },
    {
      title: 'ATS Scoring & Analysis',
      description: 'Upload your CV and get instant ATS score with detailed analysis.',
      icon: Upload,
      color: 'teal',
      link: '/cv-scoring'
    },
    {
      title: 'CV Optimization',
      description: 'Get AI-driven recommendations to boost job compatibility and stand out.',
      icon: Zap,
      color: 'yellow',
      link: '/cv-optimization'
    }
  ];

  const filteredFeatures = features.filter(feature =>
    feature.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    feature.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

    const colorClasses: Record<ColorKey, { bg: string; text: string; hover: string }> = {
    blue: {
        bg: 'bg-blue-100',
        text: 'text-blue-900',
        hover: 'hover:bg-blue-50'
    },
    slate: {
        bg: 'bg-slate-100',
        text: 'text-slate-600',
        hover: 'hover:bg-slate-50'
    },
    purple: {
        bg: 'bg-purple-100',
        text: 'text-purple-900',
        hover: 'hover:bg-purple-50'
    },
    teal: {
        bg: 'bg-teal-100',
        text: 'text-teal-900',
        hover: 'hover:bg-teal-50'
    },
    yellow: {
        bg: 'bg-yellow-100',
        text: 'text-yellow-900',
        hover: 'hover:bg-yellow-50'
    }
    };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex">

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-0 pt-16">
        {/* Main Dashboard Content */}
        <div className="px-6 py-8 lg:px-12 lg:py-12 max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-12 text-center">
            {/* Decorative Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-blue-900" />
              <span className="text-sm text-blue-900 font-medium">AI-Powered Career Tools</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Welcome to Your Dashboard
            </h1>
            <p className="text-lg lg:text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Choose a tool to get started with your career transformation
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search features..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            {filteredFeatures.map((feature) => {
              const Icon = feature.icon;
              const colors = colorClasses[feature.color];
              
              return (
                <Link
                  key={feature.title}
                  to={feature.link}
                  className="bg-white border border-gray-200 rounded-xl p-8 hover:shadow-lg transition-all duration-300 block group"
                >
                  <div className={`w-14 h-14 ${colors.bg} rounded-xl flex items-center justify-center mb-5 transition-transform`}>
                    <Icon className={`w-7 h-7 ${colors.text}`} />
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {feature.title}
                  </h3>

                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </Link>
              );
            })}
          </div>

          {/* No Results Message */}
          {filteredFeatures.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No features found matching "{searchQuery}"</p>
              <button
                onClick={() => setSearchQuery('')}
                className="mt-4 text-blue-900 hover:text-blue-800 font-medium"
              >
                Clear search
              </button>
            </div>
          )}

          {/* Quick Stats Section */}
          <section className="mb-16 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-8 lg:p-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-8 text-center">
              Your Progress
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl p-6 text-center shadow-sm">
                <div className="text-4xl font-bold text-blue-900 mb-2">0</div>
                <div className="text-gray-600 font-medium">CVs Created</div>
              </div>
              
              <div className="bg-white rounded-xl p-6 text-center shadow-sm">
                <div className="text-4xl font-bold text-slate-600 mb-2">0</div>
                <div className="text-gray-600 font-medium">ATS Scores</div>
              </div>
              
              <div className="bg-white rounded-xl p-6 text-center shadow-sm">
                <div className="text-4xl font-bold text-blue-900 mb-2">0</div>
                <div className="text-gray-600 font-medium">Portfolios Built</div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="mb-8">
            <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-8 lg:p-12 text-center text-white">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Need help getting started?
              </h2>
              <p className="text-lg lg:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Check out our guides and tutorials to make the most of Tellix's powerful features.
              </p>
              <button className="bg-white text-blue-900 px-8 py-3 rounded-lg hover:bg-blue-50 transition-all font-medium shadow-lg">
                View Tutorials
              </button>
            </div>
          </section>
        </div>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}