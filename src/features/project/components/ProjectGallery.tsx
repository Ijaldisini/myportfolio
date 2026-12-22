'use client';

import { useState } from 'react';
import { ProjectCard } from '@/features/project/components/ProjectCard';
import { GlassCard } from '@/components/cards';
import { FolderGit2 } from 'lucide-react';
type ProjectItem = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  thumbnailUrl: string;
  githubUrl?: string | null;
  demoUrl?: string | null;
  categoryId: string;
  category?: {
    id: string;
    name: string;
  } | null;
};

interface Category {
  id: string;
  name: string;
}

interface ProjectGalleryProps {
  initialProjects: ProjectItem[];
  categories: Category[];
}

export function ProjectGallery({ initialProjects, categories }: ProjectGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;

  const filteredProjects = initialProjects.filter((project) => {
    const matchesCategory = selectedCategory === 'all' || project.categoryId === selectedCategory;
    return matchesCategory;
  });

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const paginatedProjects = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-10">
      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-center bg-[rgba(15,23,42,0.6)] backdrop-blur-md p-4 sm:p-6 rounded-2xl border border-[rgba(220,206,255,0.1)] shadow-[0_8px_32px_rgba(0,0,0,0.37)] max-w-2xl mx-auto">
        {/* Categories Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto w-full justify-center pb-2 sm:pb-0 scrollbar-none flex-wrap">
          <button
            onClick={() => handleCategoryChange('all')}
            className={`px-5 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-300 ${
              selectedCategory === 'all'
                ? 'bg-[#DCCEFF] text-[#0B0F17] shadow-[0_0_20px_rgba(220,206,255,0.3)] font-semibold'
                : 'text-[#B8C3D3] hover:text-[#F8FAFC] hover:bg-[rgba(220,206,255,0.06)]'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                selectedCategory === cat.id
                  ? 'bg-[#DCCEFF] text-[#0B0F17] shadow-[0_0_20px_rgba(220,206,255,0.3)] font-semibold'
                  : 'text-[#B8C3D3] hover:text-[#F8FAFC] hover:bg-[rgba(220,206,255,0.06)]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {paginatedProjects.length === 0 ? (
        <GlassCard className="text-center py-20 max-w-xl mx-auto">
          <FolderGit2 className="w-12 h-12 text-[#DCCEFF] mx-auto mb-4 opacity-60" />
          <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">No Projects Found</h3>
          <p className="text-[#B8C3D3]">
            No projects match your selected category or search query. Try broadening your criteria!
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 w-full">
          {paginatedProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-8">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-xl bg-[rgba(220,206,255,0.06)] border border-[rgba(220,206,255,0.15)] text-[#DCCEFF] text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[rgba(220,206,255,0.12)] transition-all"
          >
            Previous
          </button>
          <div className="flex items-center gap-1.5 px-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-9 h-9 rounded-xl font-medium text-sm transition-all ${
                  currentPage === page
                    ? 'bg-[#DCCEFF] text-[#0B0F17] shadow-[0_0_15px_rgba(220,206,255,0.3)] font-semibold'
                    : 'text-[#B8C3D3] hover:text-[#F8FAFC] hover:bg-[rgba(220,206,255,0.06)]'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-xl bg-[rgba(220,206,255,0.06)] border border-[rgba(220,206,255,0.15)] text-[#DCCEFF] text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[rgba(220,206,255,0.12)] transition-all"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
