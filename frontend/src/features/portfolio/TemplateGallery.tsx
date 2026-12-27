import { useEffect, useState, useLayoutEffect } from 'react';
import { getAllTemplates, type TemplateDefinition } from './editor/management/template-registry';
import { Eye, Heart, Loader2, Filter, Search, Sparkles } from 'lucide-react';
import { Button } from "@/components/ui/button";
import DashboardHeader from '@/components/Dashboardheader';
import Footer from '@/components/Footer';

interface TemplateGalleryProps {
  onSelectTemplate: (templateId: string) => void;
}

const getGradientClass = (templateId: string): string => {
  const gradients = [
    'from-blue-600 to-purple-700',
    'from-purple-600 to-pink-600',
    'from-green-600 to-teal-600',
    'from-orange-600 to-red-600',
    'from-indigo-600 to-blue-600',
    'from-pink-600 to-rose-600',
    'from-cyan-600 to-blue-600',
    'from-amber-600 to-orange-600',
  ];
  const index = templateId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % gradients.length;
  return gradients[index];
};

const isPopularTemplate = (index: number) => index % 4 === 0;

type SortMode = 'newest' | 'popular' | null;

export const TemplateGallery = ({ onSelectTemplate }: TemplateGalleryProps) => {
  const [templates, setTemplates] = useState<TemplateDefinition[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<TemplateDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritedTemplates, setFavoritedTemplates] = useState<Set<string>>(new Set());
  const [sortMode, setSortMode] = useState<SortMode>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const allTemplates = getAllTemplates();
    setTemplates(allTemplates);
    setFilteredTemplates(allTemplates);
    setLoading(false);
  }, []);

  useEffect(() => {
    let filtered = [...templates];

    if (selectedTag) {
      filtered = filtered.filter((t) => t.tags.includes(selectedTag));
    }

    if (searchQuery) {
      const search = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.schema.name.toLowerCase().includes(search) ||
          t.schema.description.toLowerCase().includes(search)
      );
    }

    // sort
    if (sortMode === 'popular') {
      const popularIds = new Set(
        templates
          .filter((_, i) => isPopularTemplate(i))
          .map((t) => t.schema.id)
      );
      filtered = [
        ...filtered.filter((t) => popularIds.has(t.schema.id)),
        ...filtered.filter((t) => !popularIds.has(t.schema.id)),
      ];
    } else if (sortMode === 'newest') {
      filtered = [...filtered].reverse();
    }

    setFilteredTemplates(filtered);
  }, [templates, selectedTag, searchQuery, sortMode]);

  const allTags = Array.from(new Set(templates.flatMap((t) => t.tags))).sort();

  const toggleFavorite = (templateId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavoritedTemplates((prev) => {
      const next = new Set(prev);
      next.has(templateId) ? next.delete(templateId) : next.add(templateId);
      return next;
    });
  };

  const handleSort = (mode: SortMode) => {
    setSortMode((prev) => (prev === mode ? null : mode));
  };

  return (
      <div className="flex-1 flex flex-col bg-gray-50 w-full">
        {/* Hero Section */}
        <section className="pt-10 pb-12 px-4 bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 w-full">
          <div className="container mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 rounded-full mb-6 shadow-sm">
              <Sparkles className="w-4 h-4 text-blue-900" />
              <span className="text-sm font-medium text-gray-700">Showcase Your Best Work</span>
            </div>

            <h1 className="text-5xl font-serif font-bold mb-4 text-gray-900">Portfolio Templates</h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Showcase your work with stunning portfolio templates.
            </p>

            {/* Search & Filter */}
            <div className="flex flex-col md:flex-row gap-4 max-w-xl mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search portfolio templates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                />
              </div>
              <Button variant="outline" size="lg" className="gap-2 bg-white text-gray-900">
                <Filter className="w-4 h-4" />
                Filters
              </Button>
            </div>
          </div>
        </section>

        {/* Tag Tabs */}
        <section className="py-4 border-b border-gray-200 bg-white shadow-sm">
          <div className="container mx-auto px-4 flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => setSelectedTag(null)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                selectedTag === null
                  ? 'bg-blue-900 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All Templates
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all capitalize ${
                  selectedTag === tag
                    ? 'bg-blue-900 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>

        {/* Templates Grid */}
        <section className="py-4 px-4">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-600">
                Showing{" "}
                <span className="font-semibold text-gray-900">
                  {filteredTemplates.length}
                </span>{" "}
                {filteredTemplates.length === 1 ? "template" : "templates"}
              </p>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('newest')}
                  className={`transition-all ${
                    sortMode === 'newest'
                      ? 'bg-blue-900 text-white hover:bg-blue-800'
                      : 'text-gray-600'
                  }`}
                >
                  Newest
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('popular')}
                  className={`transition-all ${
                    sortMode === 'popular'
                      ? 'bg-blue-900 text-white hover:bg-blue-800'
                      : 'text-gray-600'
                  }`}
                >
                  Popular
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col justify-center items-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-blue-900 mb-4" />
                <p className="text-gray-500">Loading amazing portfolios...</p>
              </div>
            ) : filteredTemplates.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🎨</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No templates found
                </h3>
                <p className="text-gray-500">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-4xl">
                {filteredTemplates.map((template, index) => {
                  const isFavorited = favoritedTemplates.has(template.schema.id);
                  const originalIndex = templates.findIndex((t) => t.schema.id === template.schema.id);
                  const isPopular = isPopularTemplate(originalIndex);
                  const gradient = getGradientClass(template.schema.id);

                  return (
                    <div
                      key={template.schema.id}
                      className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                      style={{ animationDelay: `${index * 50}ms` }}
                      onClick={() => onSelectTemplate(template.schema.id)}
                    >
                      {/* Template Preview */}
                      <div className={`relative aspect-[4/3] overflow-hidden bg-gradient-to-br ${
                        !template.schema.thumbnail ? gradient : 'from-blue-50 via-slate-50 to-blue-100'
                      }`}>
                        {template.schema.thumbnail ? (
                          <img
                            src={template.schema.thumbnail}
                            alt={template.schema.name}
                            className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.style.display = 'none';
                              const placeholder = target.parentElement?.querySelector('.template-placeholder') as HTMLElement | null;
                              if (placeholder) placeholder.style.display = 'flex';
                            }}
                          />
                        ) : null}

                        {/* Placeholder */}
                        <div
                          className="template-placeholder flex flex-col items-center justify-center h-full text-gray-600"
                          style={{ display: template.schema.thumbnail ? 'none' : 'flex' }}
                        >
                          <div className="text-6xl mb-4">🎨</div>
                          <p className="text-sm font-medium">Modern Portfolio Template</p>
                          <p className="text-xs text-gray-500 mt-1">Click to start editing</p>
                        </div>

                        {/* Badges */}
                        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                          {isPopular && (
                            <div className="px-3 py-1 bg-blue-900 text-white text-xs font-medium rounded-full shadow-lg">
                              ⭐ Popular
                            </div>
                          )}
                          {template.tags[0] && (
                            <div className="px-3 py-1 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-medium rounded-full ml-auto capitalize">
                              {template.tags[0]}
                            </div>
                          )}
                        </div>

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
                          <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                            <Button
                              size="lg"
                              className="gap-2 bg-white text-gray-900 hover:bg-gray-100 border-none font-semibold shadow-xl"
                            >
                              <Eye className="w-4 h-4" />
                              Start Editing
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Template Info */}
                      <div className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-gray-900 mb-1 group-hover:text-blue-900 transition-colors">
                              {template.schema.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {template.tags[0] && (
                                <span className="capitalize">{template.tags[0]}</span>
                              )}
                              {template.tags[0] && template.tags[1] && ' • '}
                              {template.tags[1] && (
                                <span className="capitalize">{template.tags[1]}</span>
                              )}
                            </p>
                          </div>
                          <button
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                            onClick={(e) => toggleFavorite(template.schema.id, e)}
                          >
                            <Heart
                              className={`w-5 h-5 transition-all ${
                                isFavorited
                                  ? 'text-red-500 fill-red-500'
                                  : 'text-gray-400 hover:text-red-500 hover:fill-red-500'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4 bg-gradient-to-br from-blue-900 to-blue-800 text-white">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Can't Find What You're Looking For?
            </h2>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-8">
              More templates are coming soon! Get started with one of our existing templates
              and customize it to match your style.
            </p>
            <Button
              size="lg"
              className="bg-white text-blue-900 hover:bg-gray-100 font-semibold px-8"
              onClick={() =>
                filteredTemplates.length > 0 &&
                onSelectTemplate(filteredTemplates[0].schema.id)
              }
            >
              Start Building
            </Button>
          </div>
        </section>

        <Footer />
      </div>
  );
};

export default TemplateGallery;


