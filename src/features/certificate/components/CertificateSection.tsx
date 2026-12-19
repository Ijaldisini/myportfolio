import { getCertificate } from '../queries/getCertificate';

export async function CertificateSection() {
  const certificates = await getCertificate();

  return (
    <section className="py-24">
      <h2 className="text-4xl font-bold">Certificates</h2>

      <div className="mt-8 space-y-5">
        {certificates.map((certificate) => (
          <div key={certificate.id}>
            <h3 className="font-semibold">{certificate.title}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}
