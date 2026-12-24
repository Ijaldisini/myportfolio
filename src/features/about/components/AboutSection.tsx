import Image from 'next/image';
import { getAbout } from '../queries/getAbout';
import { GlassCard } from '@/components/cards';

export async function AboutSection() {
  const about = await getAbout();

  if (!about) {
    return null;
  }

  return (
    <section id="about" className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden scroll-mt-28">
      {/* Background Aurora / Glow Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#171A4A]/40 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Heading */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] font-sans mb-3">
            About Me
          </h2>
          <div className="w-16 h-1 bg-[#DCCEFF] mx-auto rounded-full opacity-60" />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Text Content */}
          <div className="lg:col-span-7 space-y-6">
            {about.fullName && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[rgba(220,206,255,0.08)] border border-[rgba(220,206,255,0.20)] text-[#DCCEFF] text-sm font-medium">
                <span>Hello, I am</span>
                <span className="font-semibold">{about.fullName}</span>
              </div>
            )}

            {about.headline && (
              <h3 className="text-2xl sm:text-3xl font-semibold text-[#E2E8F0] font-sans leading-snug">
                {about.headline}
              </h3>
            )}

            <div className="space-y-4 text-[#B8C3D3] text-base sm:text-lg leading-relaxed font-sans">
              <p>{about.bio}</p>
            </div>

            {/* Additional details or metadata if available */}
            <div className="pt-4 flex flex-wrap gap-4">
              <div className="px-5 py-3 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[rgba(203,213,225,0.15)] backdrop-blur-md">
                <span className="block text-xs text-[#94A3B8] uppercase tracking-wider font-medium">Availability</span>
                <span className="text-sm font-semibold text-emerald-400 flex items-center gap-2 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Available for opportunities
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Rounded Glass Portrait Frame */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md aspect-square rounded-[24px] p-2 bg-[rgba(255,255,255,0.04)] border border-[rgba(203,213,225,0.20)] backdrop-blur-2xl shadow-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#171A4A]/60 to-transparent pointer-events-none" />
              
              {about.profileImageUrl ? (
                <div className="relative w-full h-full rounded-[20px] overflow-hidden">
                  <Image
                    src={about.profileImageUrl}
                    alt={about.fullName || 'Profile Portrait'}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 400px"
                    priority
                  />
                </div>
              ) : (
                <div className="w-full h-full rounded-[20px] bg-[rgba(35,52,74,0.5)] flex items-center justify-center text-[#B8C3D3]">
                  <span className="text-sm font-medium">No Portrait Available</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
