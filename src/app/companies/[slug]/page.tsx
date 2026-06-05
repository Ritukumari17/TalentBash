import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';

export const revalidate = 86400; // 24 hours ISR or static generation

// FS3: generateStaticParams from real database
export async function generateStaticParams() {
  const companies = await prisma.company.findMany({
    select: { slug: true }
  });
  
  return companies.map((company) => ({
    slug: company.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = await prisma.company.findUnique({ where: { slug } });
  
  if (!company) return { title: 'Company Not Found' };
  
  return {
    title: `${company.name} Salaries, Reviews & Interviews | TalentDash`,
    description: `Detailed compensation data and statistics for ${company.name}.`,
    alternates: {
      canonical: `/companies/${slug}`
    }
  };
}

// Helper to get absolute URL for API calls if needed, but here we can query Prisma directly for Server Component performance
export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const company = await prisma.company.findUnique({
    where: { slug }
  });

  if (!company) {
    notFound();
  }

  const salaries = await prisma.salary.findMany({
    where: { company_slug: slug },
    orderBy: { submitted_at: 'desc' }
  });

  // Calculate stats
  let median_compensation = 0;
  if (salaries.length > 0) {
    const sortedTcs = salaries.map(s => s.total_compensation).sort((a, b) => a - b);
    const mid = Math.floor(sortedTcs.length / 2);
    median_compensation = sortedTcs.length % 2 !== 0 
      ? sortedTcs[mid] 
      : Math.round((sortedTcs[mid - 1] + sortedTcs[mid]) / 2);
  }

  const levelDistribution: Record<string, number> = {};
  salaries.forEach(s => {
    const level = s.level_standardized;
    levelDistribution[level] = (levelDistribution[level] || 0) + 1;
  });

  // SEO markup (JSON-LD)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    url: `https://talentdash.com/companies/${slug}`
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* Header */}
      <div className="bg-color-surface border border-color-border rounded-lg p-8 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-4xl font-bold text-color-deep mb-2 capitalize">{company.name}</h1>
          <p className="text-color-muted">Software Engineering Compensation Data</p>
        </div>
        <div className="mt-4 md:mt-0 text-right">
          <div className="text-sm font-medium text-color-muted mb-1">Median Total Comp</div>
          <div className="text-3xl font-bold text-color-primary">
            ₹{(median_compensation / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Stats & Distribution */}
        <div className="space-y-8">
          <div className="bg-color-surface border border-color-border rounded-lg p-6">
            <h3 className="text-lg font-bold text-color-deep mb-4">Level Distribution</h3>
            {Object.keys(levelDistribution).length === 0 ? (
              <p className="text-color-muted text-sm">No data available.</p>
            ) : (
              <ul className="space-y-3">
                {Object.entries(levelDistribution)
                  .sort((a, b) => b[1] - a[1])
                  .map(([level, count]) => (
                  <li key={level} className="flex justify-between items-center text-sm">
                    <span className="font-medium text-color-body">{level.replace('_', ' ')}</span>
                    <span className="bg-color-hover text-color-deep px-2 py-1 rounded text-xs font-medium">{count} records</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          <div className="bg-color-surface border border-color-border rounded-lg p-6">
            <h3 className="text-lg font-bold text-color-deep mb-4">Data Quality</h3>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-color-muted">Total Submissions</span>
              <span className="font-medium">{salaries.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-color-muted">Verified</span>
              <span className="font-medium text-color-success">{salaries.filter(s => s.is_verified).length}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Salary Table */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold text-color-deep mb-4">Recent Salaries</h2>
          <div className="overflow-x-auto border border-color-border rounded-lg bg-color-surface">
            <table className="w-full text-left text-sm text-color-body">
              <thead className="bg-color-hover text-color-deep border-b border-color-border">
                <tr>
                  <th className="p-4 font-semibold">Role & Level</th>
                  <th className="p-4 font-semibold">Location</th>
                  <th className="p-4 font-semibold text-right">Base</th>
                  <th className="p-4 font-semibold text-right">Total Comp</th>
                </tr>
              </thead>
              <tbody>
                {salaries.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-color-muted">No salaries found for {company.name}.</td>
                  </tr>
                )}
                {salaries.map((salary) => (
                  <tr key={salary.id} className="border-b border-color-border hover:bg-color-hover/50">
                    <td className="p-4">
                      <div className="font-medium text-color-deep">{salary.role}</div>
                      <div className="text-xs text-color-muted mt-1">{salary.level_standardized.replace('_', ' ')} • {salary.experience_years} yoe</div>
                    </td>
                    <td className="p-4">{salary.location}</td>
                    <td className="p-4 text-right">
                      {salary.currency} {(salary.base_salary / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-4 text-right font-bold text-color-deep">
                      {salary.currency} {(salary.total_compensation / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
      </div>
    </div>
  );
}
