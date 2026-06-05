import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const revalidate = 86400; // Comparison pages cache for 24 hours

export const metadata = {
  title: 'Compare Tech Salaries | TalentDash',
  description: 'Side-by-side comparison of tech salaries, bonuses, and equity.',
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams;
  const company1 = typeof params.company1 === 'string' ? params.company1 : '';
  const company2 = typeof params.company2 === 'string' ? params.company2 : '';
  const role = typeof params.role === 'string' ? params.role : '';
  const level = typeof params.level === 'string' ? params.level : '';

  // Get all companies for dropdowns
  const companies = await prisma.company.findMany({
    orderBy: { name: 'asc' }
  });

  let comparisonData = null;

  if (company1 && company2) {
    const where1: any = { company_slug: company1 };
    const where2: any = { company_slug: company2 };
    
    if (role) {
      where1.role = { contains: role };
      where2.role = { contains: role };
    }
    if (level) {
      where1.level_standardized = level;
      where2.level_standardized = level;
    }

    const [salaries1, salaries2] = await Promise.all([
      prisma.salary.findMany({ where: where1 }),
      prisma.salary.findMany({ where: where2 })
    ]);

    const getMedian = (salaries: any[], field: string) => {
      if (salaries.length === 0) return 0;
      const sorted = salaries.map(s => s[field]).sort((a: number, b: number) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 !== 0 
        ? sorted[mid] 
        : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
    };

    comparisonData = {
      record1: {
        company: companies.find(c => c.slug === company1)?.name || company1,
        base_salary: getMedian(salaries1, 'base_salary'),
        bonus: getMedian(salaries1, 'bonus'),
        stock: getMedian(salaries1, 'stock'),
        total_compensation: getMedian(salaries1, 'total_compensation'),
        data_points: salaries1.length
      },
      record2: {
        company: companies.find(c => c.slug === company2)?.name || company2,
        base_salary: getMedian(salaries2, 'base_salary'),
        bonus: getMedian(salaries2, 'bonus'),
        stock: getMedian(salaries2, 'stock'),
        total_compensation: getMedian(salaries2, 'total_compensation'),
        data_points: salaries2.length
      }
    };
  }

  const formatCurrency = (val: number) => `₹${(val / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-color-deep mb-2 text-center">Compare Offers</h1>
      <p className="text-color-muted text-center mb-10">Compare compensation packages across companies.</p>

      {/* Comparison Form */}
      <form className="bg-color-surface border border-color-border p-6 rounded-lg mb-10 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-color-body mb-2">Company 1</label>
            <select name="company1" defaultValue={company1} required className="w-full border border-color-border p-3 rounded-md text-sm bg-color-app">
              <option value="" disabled>Select Company 1</option>
              {companies.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-color-body mb-2">Company 2</label>
            <select name="company2" defaultValue={company2} required className="w-full border border-color-border p-3 rounded-md text-sm bg-color-app">
              <option value="" disabled>Select Company 2</option>
              {companies.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-color-body mb-2">Role (Optional)</label>
            <input name="role" defaultValue={role} className="w-full border border-color-border p-3 rounded-md text-sm bg-color-app" placeholder="e.g. Software Engineer" />
          </div>
          <div>
            <label className="block text-sm font-medium text-color-body mb-2">Level (Optional)</label>
            <select name="level" defaultValue={level} className="w-full border border-color-border p-3 rounded-md text-sm bg-color-app">
              <option value="">All Levels</option>
              <option value="L3">L3</option>
              <option value="L4">L4</option>
              <option value="L5">L5</option>
              <option value="SDE_I">SDE I</option>
              <option value="SDE_II">SDE II</option>
              <option value="SDE_III">SDE III</option>
            </select>
          </div>
        </div>
        
        <button type="submit" className="w-full bg-color-primary text-white p-3 rounded-md font-medium hover:bg-opacity-90 transition-opacity">
          Compare Offers
        </button>
      </form>

      {/* Comparison Results */}
      {comparisonData && (
        <div className="bg-color-surface border border-color-border rounded-lg overflow-hidden shadow-sm">
          <div className="grid grid-cols-3 bg-color-hover border-b border-color-border">
            <div className="p-4 font-semibold text-color-deep border-r border-color-border">Metric</div>
            <div className="p-4 font-bold text-color-deep text-center capitalize border-r border-color-border">
              {comparisonData.record1.company}
              <div className="text-xs font-normal text-color-muted mt-1">{comparisonData.record1.data_points} records</div>
            </div>
            <div className="p-4 font-bold text-color-deep text-center capitalize">
              {comparisonData.record2.company}
              <div className="text-xs font-normal text-color-muted mt-1">{comparisonData.record2.data_points} records</div>
            </div>
          </div>
          
          <div className="grid grid-cols-3 border-b border-color-border hover:bg-color-hover/50">
            <div className="p-4 text-color-body font-medium border-r border-color-border">Base Salary</div>
            <div className="p-4 text-center text-color-deep">{formatCurrency(comparisonData.record1.base_salary)}</div>
            <div className="p-4 text-center text-color-deep">{formatCurrency(comparisonData.record2.base_salary)}</div>
          </div>

          <div className="grid grid-cols-3 border-b border-color-border hover:bg-color-hover/50">
            <div className="p-4 text-color-body font-medium border-r border-color-border">Bonus</div>
            <div className="p-4 text-center text-color-deep">{formatCurrency(comparisonData.record1.bonus)}</div>
            <div className="p-4 text-center text-color-deep">{formatCurrency(comparisonData.record2.bonus)}</div>
          </div>

          <div className="grid grid-cols-3 border-b border-color-border hover:bg-color-hover/50">
            <div className="p-4 text-color-body font-medium border-r border-color-border">Stock / Equity</div>
            <div className="p-4 text-center text-color-deep">{formatCurrency(comparisonData.record1.stock)}</div>
            <div className="p-4 text-center text-color-deep">{formatCurrency(comparisonData.record2.stock)}</div>
          </div>

          <div className="grid grid-cols-3 bg-color-hover/30">
            <div className="p-4 text-color-deep font-bold border-r border-color-border">Total Compensation</div>
            <div className="p-4 text-center font-bold text-color-primary text-lg">{formatCurrency(comparisonData.record1.total_compensation)}</div>
            <div className="p-4 text-center font-bold text-color-primary text-lg">{formatCurrency(comparisonData.record2.total_compensation)}</div>
          </div>
          
          {/* Delta highlight */}
          <div className="p-4 text-center border-t border-color-border bg-color-app text-sm text-color-body">
            {comparisonData.record1.total_compensation > comparisonData.record2.total_compensation ? (
              <span className="font-medium text-color-success">
                <span className="capitalize">{comparisonData.record1.company}</span> pays {formatCurrency(comparisonData.record1.total_compensation - comparisonData.record2.total_compensation)} more on average.
              </span>
            ) : comparisonData.record2.total_compensation > comparisonData.record1.total_compensation ? (
              <span className="font-medium text-color-success">
                <span className="capitalize">{comparisonData.record2.company}</span> pays {formatCurrency(comparisonData.record2.total_compensation - comparisonData.record1.total_compensation)} more on average.
              </span>
            ) : (
              <span>Both companies pay roughly the same median total compensation.</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
