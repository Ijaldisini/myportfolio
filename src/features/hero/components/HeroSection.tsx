"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Download, Sparkles, X, FileText, Eye } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface CvRecord {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number | null;
  uploadedAt: string;
}

interface HeroSectionProps {
  initialData?: {
    id: string;
    title: string;
    subtitle: string | null;
    description: string;
    githubUrl: string;
    linkedinUrl: string;
    instagramUrl: string;
    primaryCta: string;
    secondaryCta: string;
    heroImageUrl: string;
  } | null;
}

function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function HeroSection({ initialData }: HeroSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [cvs, setCvs] = useState<CvRecord[] | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  const openModal = useCallback(async () => {
    setModalOpen(true);
    setModalLoading(true);
    setModalError("");
    try {
      const res = await fetch("/api/cv", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load CV list.");
      }
      const json = await res.json();
      setCvs(json.data || []);
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : "Failed to load CV list.");
      setCvs([]);
    } finally {
      setModalLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  if (!initialData) {
    return null;
  }

  const data = initialData;

  const handleDownload = (cv: CvRecord) => {
    // Supabase Storage public URL with ?download= triggers Content-Disposition:
    // attachment so the browser saves the file instead of previewing it.
    try {
      const downloadUrl = new URL(cv.fileUrl);
      downloadUrl.searchParams.set("download", cv.fileName || "cv.pdf");
      window.open(downloadUrl.toString(), "_blank", "noopener,noreferrer");
    } catch {
      window.open(cv.fileUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handlePreview = (cv: CvRecord) => {
    // Open the original public Supabase PDF URL unchanged in a new tab so
    // Chrome's built-in PDF Viewer renders it inline.
    window.open(cv.fileUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-background text-foreground py-20 px-4 sm:px-6 lg:px-8">
      {/* Background Aurora / Gradient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[550px] lg:w-[700px] h-[350px] sm:h-[550px] lg:h-[700px] bg-gradient-to-tr from-primary/20 via-purple-500/10 to-blue-500/20 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Text Content & CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:col-span-7 space-y-6 text-center lg:text-left"
        >
          {/* Availability Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-xs sm:text-sm font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Available for new projects
            </span>
          </div>

          {/* Title & Subtitle */}
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              {data.title}
            </h1>
            {data.subtitle && (
              <p className="text-xl sm:text-2xl font-medium text-primary/90">
                {data.subtitle}
              </p>
            )}
          </div>

          {/* Description */}
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">
            {data.description}
          </p>

          {/* CTA Row */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium shadow-lg hover:opacity-95 transition-all group"
            >
              {data.primaryCta || "View Projects"}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <button
              type="button"
              onClick={() => void openModal()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur-md font-medium transition-all"
            >
              <Download className="w-4 h-4" />
              {data.secondaryCta || "Download CV"}
            </button>
          </div>

          {/* Compact Social Links with Inline Brand SVGs */}
          <div className="flex items-center justify-center lg:justify-start gap-4 pt-4 text-muted-foreground">
            {data.githubUrl && (
              <Link
                href={data.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:text-foreground transition-all"
                aria-label="GitHub Profile"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </Link>
            )}
            {data.linkedinUrl && (
              <Link
                href={data.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:text-foreground transition-all"
                aria-label="LinkedIn Profile"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451c.979 0 1.778-.773 1.778-1.729V1.729C24 .774 23.205 0 22.225 0z" />
                </svg>
              </Link>
            )}
            {data.instagramUrl && (
              <Link
                href={data.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:text-foreground transition-all"
                aria-label="Instagram Profile"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </Link>
            )}
          </div>
        </motion.div>

        {/* Right Column: Profile Image / Rounded Glass Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="lg:col-span-5 flex justify-center"
        >
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 lg:w-[400px] lg:h-[400px]">
            <div className="absolute inset-0 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-blue-500/10 pointer-events-none" />
              <div className="relative w-full h-full flex items-center justify-center">
                <Image
                  src={data.heroImageUrl || "/images/hero.png"}
                  alt={data.title}
                  fill
                  sizes="(max-width: 640px) 288px, (max-width: 1024px) 320px, 400px"
                  priority
                  className="object-cover rounded-3xl transition-transform duration-500 hover:scale-105"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Download CV Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-modal-title"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 id="cv-modal-title" className="text-lg font-semibold text-white">
                  Download CV
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {modalLoading && (
                  <p className="text-sm text-slate-400">Loading CV list...</p>
                )}

                {!modalLoading && modalError && (
                  <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    {modalError}
                  </div>
                )}

                {!modalLoading && !modalError && cvs && cvs.length === 0 && (
                  <p className="text-sm text-slate-400">No CVs are available yet.</p>
                )}

                {!modalLoading && !modalError && cvs && cvs.length > 0 && (
                  <ul className="max-h-72 space-y-2 overflow-y-auto">
                    {cvs.map((cv) => (
                      <li
                        key={cv.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#111C30]/70 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <FileText className="h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">{cv.fileName}</p>
                            {formatBytes(cv.fileSize) && (
                              <p className="text-xs text-slate-400">{formatBytes(cv.fileSize)}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handlePreview(cv)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-green-300 hover:bg-white/10"
                            aria-label={`Preview ${cv.fileName}`}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownload(cv)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-white/10"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            Download
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
