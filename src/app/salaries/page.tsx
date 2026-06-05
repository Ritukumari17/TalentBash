import Link from 'next/link';
import Form from 'next/form';

// Helper to get absolute URL for API calls
const getBaseUrl = () => {
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  return 'http://localhost:3000';
};

export const revalidate = 300; // ISR revalidation

export const metadata = {
  title: 'Tech Salaries in India | TalentDash',
  description: 'Comparable, structured salary data for tech roles.',
  alternates: {
    canonical: '/salaries'
  }
};

export default async function SalariesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams;
  const company = typeof params.company === 'string' ? params.company : '';
  const role = typeof params.role === 'string' ? params.role : '';
  const level = typeof params.level === 'string' ? params.level : '';
  const location = typeof params.location === 'string' ? params.location : '';
  const page = typeof params.page === 'string' ? params.page : '1';
  const sort = typeof params.sort === 'string' ? params.sort : 'recent';
  const q = typeof params.q === 'string' ? params.q : '';

  const queryParams = new URLSearchParams();
  if (company) queryParams.set('company', company);
  if (role) queryParams.set('role', role);
  if (level) queryParams.set('level', level);
  if (location) queryParams.set('location', location);
  if (page) queryParams.set('page', page);
  if (sort) queryParams.set('sort', sort);
  if (q) queryParams.set('q', q);

  const res = await fetch(`${getBaseUrl()}/api/salaries?${queryParams.toString()}`, {
    next: { tags: ['salaries'], revalidate: 300 }
  });

  if (!res.ok) {
    return <div className="p-8 text-color-error">Failed to load salaries</div>;
  }

  const { data: salaries, meta } = await res.json();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-color-deep">Tech Salaries</h1>
        <Link href="/compare" className="bg-color-surface border border-color-border text-color-deep px-4 py-2 rounded text-sm font-medium hover:bg-color-hover transition-colors shadow-sm">
          Compare Offers
        </Link>
      </div>
      
      {/* Filters Form */}
      <Form action="/salaries" className="bg-color-surface border border-color-border p-4 rounded-lg mb-8 grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="col-span-2 md:col-span-5 mb-2">
          <label className="block text-sm font-medium text-color-body mb-1">Global Search</label>
          <input name="q" defaultValue={q} className="w-full border border-color-border p-3 rounded text-sm bg-color-app" placeholder="Search by company, role, or location..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-color-body mb-1">Company</label>
          <input name="company" defaultValue={company} className="w-full border border-color-border p-2 rounded text-sm" placeholder="e.g. Amazon" />
        </div>
        <div>
          <label className="block text-sm font-medium text-color-body mb-1">Role</label>
          <input name="role" defaultValue={role} className="w-full border border-color-border p-2 rounded text-sm" placeholder="e.g. Software Engineer" />
        </div>
        <div>
          <label className="block text-sm font-medium text-color-body mb-1">Level</label>
          <select name="level" defaultValue={level} className="w-full border border-color-border p-2 rounded text-sm">
            <option value="">All</option>
            <option value="L3">L3</option>
            <option value="L4">L4</option>
            <option value="L5">L5</option>
            <option value="L6">L6</option>
            <option value="SDE_I">SDE I</option>
            <option value="SDE_II">SDE II</option>
            <option value="SDE_III">SDE III</option>
            <option value="Staff">Staff</option>
            <option value="Principal">Principal</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-color-body mb-1">Sort By</label>
          <select name="sort" defaultValue={sort} className="w-full border border-color-border p-2 rounded text-sm">
            <option value="recent">Recent</option>
            <option value="tc_desc">Total Comp (High to Low)</option>
            <option value="tc_asc">Total Comp (Low to High)</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button type="submit" className="bg-color-primary text-white px-4 py-2 rounded text-sm font-medium hover:bg-opacity-90 w-full">
            Search
          </button>
          {(company || role || level || q || sort !== 'recent') && (
            <Link href="/salaries" className="bg-color-hover text-color-deep px-4 py-2 rounded text-sm font-medium text-center w-full flex items-center justify-center">
              Clear
            </Link>
          )}
        </div>
      </Form>

      <div className="overflow-x-auto border border-color-border rounded-lg bg-color-surface">
        <table className="w-full text-left text-sm text-color-body">
          <thead className="bg-color-hover text-color-deep border-b border-color-border">
            <tr>
              <th className="p-4 font-semibold">Company</th>
              <th className="p-4 font-semibold">Role</th>
              <th className="p-4 font-semibold">Level</th>
              <th className="p-4 font-semibold">Location</th>
              <th className="p-4 font-semibold text-right">Base</th>
              <th className="p-4 font-semibold text-right">Total Comp</th>
              <th className="p-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {salaries.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-color-muted">No salaries found matching your criteria.</td>
              </tr>
            )}
            {salaries.map((salary: any) => (
              <tr key={salary.id} className="border-b border-color-border hover:bg-color-hover/50">
                <td className="p-4 font-medium text-color-deep">
                  <Link href={`/companies/${salary.company_slug}`} className="hover:text-color-primary">
                    {salary.company}
                  </Link>
                </td>
                <td className="p-4">{salary.role}</td>
                <td className="p-4">
                  <span className="bg-color-hover px-2 py-1 rounded text-xs font-medium">
                    {salary.level_standardized.replace('_', ' ')}
                  </span>
                </td>
                <td className="p-4">{salary.location}</td>
                <td className="p-4 text-right">
                  {salary.currency} {(salary.base_salary / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </td>
                <td className="p-4 text-right font-bold text-color-deep">
                  {salary.currency} {(salary.total_compensation / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </td>
                <td className="p-4 text-right">
                  <Link href={`/compare?company1=${salary.company_slug}&role=${encodeURIComponent(salary.role)}&level=${salary.level_standardized}`} className="text-xs font-medium text-color-primary hover:underline bg-color-primary/10 px-3 py-1.5 rounded-md hover:bg-color-primary hover:text-white transition-colors">
                    Compare
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: meta.totalPages }).map((_, i) => {
            const p = i + 1;
            const newParams = new URLSearchParams(queryParams.toString());
            newParams.set('page', p.toString());
            return (
              <Link 
                key={p} 
                href={`/salaries?${newParams.toString()}`}
                className={`px-3 py-1 rounded border ${p === parseInt(page) ? 'bg-color-primary text-white border-color-primary' : 'border-color-border text-color-body hover:bg-color-hover'}`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
