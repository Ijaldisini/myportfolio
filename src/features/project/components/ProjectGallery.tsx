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
    <div className="listing-gallery">
      <div className="listing-filters flex flex-wrap justify-center gap-3">
          <button
            onClick={() => handleCategoryChange('all')}
            aria-pressed={selectedCategory === 'all'} className={`portfolio-action whitespace-nowrap ${selectedCategory === 'all' ? 'portfolio-primary' : ''}`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              aria-pressed={selectedCategory === cat.id} className={`portfolio-action whitespace-nowrap ${selectedCategory === cat.id ? 'portfolio-primary' : ''}`}
            >
              {cat.name}
            </button>
          ))}
      </div>

      {/* Projects Grid */}
      {paginatedProjects.length === 0 ? (
        <GlassCard className="text-center py-20 max-w-xl mx-auto">
          <FolderGit2 className="w-12 h-12 text-[#DCCEFF] mx-auto mb-4 opacity-60" />
          <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">No Projects Found</h3>
          <p className="text-[#B8C3D3]">
            No projects match this category.
          </p>
        </GlassCard>
      ) : (
        <div className="portfolio-grid listing-grid portfolio-card-grid">
          {paginatedProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="listing-pages flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="portfolio-action disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <div className="flex flex-wrap justify-center gap-1.5">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                aria-current={currentPage === page} className={`portfolio-action whitespace-nowrap ${currentPage === page ? 'portfolio-primary' : ''}`}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="portfolio-action disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
