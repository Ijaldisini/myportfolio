import { getExperience } from '../queries/getExperience';

export async function ExperienceSection() {
  const experiences = await getExperience();

  return (
    <section id="experience" className="py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto scroll-mt-28">
      <div className="text-center mb-16">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] font-['General_Sans',sans-serif]">
          Experience
        </h2>
        <p className="mt-3 text-base text-[#B8C3D3] max-w-2xl mx-auto font-['Inter',sans-serif]">
          My professional journey and track record in software engineering.
        </p>
      </div>

      {(!experiences || experiences.length === 0) ? (
        <div className="text-center py-12 rounded-2xl border border-[rgba(203,213,225,0.30)] bg-[rgba(255,255,255,0.08)] backdrop-blur-xl">
          <p className="text-[#B8C3D3] font-['Inter',sans-serif]">No experience records available at the moment.</p>
        </div>
      ) : (
        <div className="relative border-l border-[rgba(203,213,225,0.20)] ml-4 sm:ml-8 space-y-12">
          {experiences.map((exp) => {
            const formatMonthYear = (dateInput: Date | string | null) => {
              if (!dateInput) return '';
              const iso = typeof dateInput === 'string' ? dateInput.slice(0, 10) : dateInput.toISOString().slice(0, 10);
              const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
              if (!match) return '';
              const [, year, month, day] = match;
              const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
              if (isNaN(date.getTime())) return '';
              return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
            };

            const startStr = formatMonthYear(exp.startDate);
            const endStr = exp.isCurrent ? 'Present' : formatMonthYear(exp.endDate);
            const dateRange = startStr ? (endStr ? `${startStr} — ${endStr}` : startStr) : '';

            return (
              <div key={exp.id} className="relative pl-8 sm:pl-10 group">
                {/* Timeline node dot */}
                <div className="absolute -left-[5px] top-1.5 w-3 h-3 rounded-full bg-[#DCCEFF] border-2 border-[#091A2F] shadow-md group-hover:scale-125 transition-transform" />

                <div className="rounded-2xl border border-[rgba(203,213,225,0.30)] bg-[rgba(255,255,255,0.08)] backdrop-blur-xl p-6 sm:p-8 shadow-xl transition-all duration-300 hover:border-[rgba(220,206,255,0.40)]">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-xl font-semibold text-[#F8FAFC] font-['General_Sans',sans-serif]">
                        {exp.title}
                      </h3>
                      <p className="text-base font-medium text-[#DCCEFF] font-['Inter',sans-serif] mt-0.5">
                        {exp.company}
                        {exp.employmentType && <span className="text-[#B8C3D3] font-normal"> • {exp.employmentType}</span>}
                      </p>
                    </div>
                    {dateRange && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[rgba(220,206,255,0.1)] text-[#DCCEFF] border border-[rgba(220,206,255,0.2)] w-fit">
                        {dateRange}
                      </span>
                    )}
                  </div>

                  {exp.location && (
                    <p className="text-sm text-[#94A3B8] font-['Inter',sans-serif] mb-4">
                      📍 {exp.location}
                    </p>
                  )}

                  {exp.description && (
                    <div className="text-sm sm:text-base text-[#E2E8F0] font-['Inter',sans-serif] leading-relaxed whitespace-pre-line mt-4 pt-4 border-t border-[rgba(203,213,225,0.15)]">
                      {exp.description}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
