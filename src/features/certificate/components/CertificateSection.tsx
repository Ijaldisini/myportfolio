import { getCertificate } from '../queries/getCertificate';
import { CertificateCard } from './CertificateCard';
import { GlassCard } from '@/components/cards';
import { Award } from 'lucide-react';

export async function CertificateSection() {
  const certificates = await getCertificate();

  return (
    <section id="certificates" className="py-24 relative scroll-mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F8FAFC] tracking-tight">
            Certificates
          </h2>
          <p className="mt-4 text-[#B8C3D3] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Professional certifications, continuous learning badges, and validated technical credentials.
          </p>
        </div>

        {/* Certificates Grid / Empty State */}
        {!certificates || certificates.length === 0 ? (
          <GlassCard className="text-center py-16 max-w-xl mx-auto">
            <Award className="w-12 h-12 text-[#DCCEFF] mx-auto mb-4 opacity-60" />
            <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">No Certificates Found</h3>
            <p className="text-[#B8C3D3]">Certificates are currently being updated. Please check back soon!</p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 w-full">
            {certificates.map((certificate) => (
              <CertificateCard key={certificate.id} certificate={certificate} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
