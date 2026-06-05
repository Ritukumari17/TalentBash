import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const revalidate = 3600;

export const metadata = {
  title: 'TalentDash - Tech Salaries, Reviews & Interviews',
  description: 'Structured, comparable, decision-ready career data served at internet scale.',
};

export default async function Home() {
  const recentSalaries = await prisma.salary.findMany({
    orderBy: { submitted_at: 'desc' },
    take: 6
  });

  const companies = await prisma.company.findMany({
    take: 6,
    orderBy: { name: 'asc' }
  });

  const totalSalaries = await prisma.salary.count();
  const totalCompanies = await prisma.company.count();

  return (
    <main className="min-h-screen bg-[#F7F7F7] font-sans pb-24">
      <section className="bg-white border-b border-gray-200 pt-16 pb-16 px-6 text-center flex flex-col items-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold tracking-widest uppercase shadow-sm">
              <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" aria-hidden="true"></span>
              Real-Time Intelligence
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight tracking-tight mb-6">
            Discover True Tech Compensation.<br/>
            <span className="text-indigo-600">Benchmark Your Career.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl leading-relaxed">
            The definitive source for engineering salaries in India. Make data-driven career moves with our structured, comparable, and decision-ready database.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14 w-full">
            <Link className="inline-flex items-center justify-center bg-indigo-600 text-white px-8 py-3.5 rounded-xl font-bold text-base hover:bg-indigo-700 hover:shadow-lg active:scale-95 transition-all w-full sm:w-auto" href="/salaries">
              Search Database
            </Link>
            <Link className="inline-flex items-center justify-center bg-white text-slate-800 border-2 border-gray-200 px-8 py-3.5 rounded-xl font-bold text-base hover:border-indigo-200 hover:bg-indigo-50 active:scale-95 transition-all w-full sm:w-auto" href="/compare">
              Compare Offers
            </Link>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 pt-10 border-t border-gray-200 w-full">
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold tracking-widest uppercase text-slate-500 mb-2">Verified Offers</span>
              <span className="text-3xl font-black text-slate-900">{totalSalaries.toLocaleString()}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold tracking-widest uppercase text-slate-500 mb-2">Organizations</span>
              <span className="text-3xl font-black text-slate-900">{totalCompanies.toLocaleString()}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold tracking-widest uppercase text-slate-500 mb-2">Data Confidence</span>
              <span className="text-3xl font-black text-indigo-600">100%</span>
            </div>
          </div>
        </div>
      </section>

      
      <div className="max-w-7xl mx-auto px-6 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[20px] font-bold text-[#222222] tracking-tight">Recently Added Offers</h2>
              <Link className="text-[13px] font-semibold text-[#FF5A5F] hover:underline" href="/salaries">
                View all database →
              </Link>
            </div>
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#EBEBEB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left whitespace-nowrap">
                  <thead>
                    <tr className="bg-[#F7F7F7] border-b border-[#EBEBEB]">
                      <th className="py-4 px-6 text-[12px] uppercase tracking-wider font-bold text-[#717171]">Company & Role</th>
                      <th className="py-4 px-6 text-[12px] uppercase tracking-wider font-bold text-[#717171]">Level</th>
                      <th className="py-4 px-6 text-[12px] uppercase tracking-wider font-bold text-[#717171] text-right">Total Comp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBEBEB]">
                    {recentSalaries.map(salary => (
                      <tr key={salary.id} className="hover:bg-[#F9F9F9] transition-colors">
                        <td className="py-6 px-6">
                          <Link className="font-extrabold text-[#222222] hover:text-[#FF5A5F] transition-colors text-[17px] capitalize" href={`/companies/${salary.company_slug}`}>
                            {salary.company}
                          </Link>
                          <div className="text-[14px] text-[#717171] mt-1 font-medium flex items-center gap-1.5">
                            {salary.role}
                            <span className="text-[#D0D0D0] text-[10px]">●</span>
                            <span>{salary.location}</span>
                          </div>
                        </td>
                        <td className="py-6 px-6">
                          <span className="px-4 py-1.5 rounded-full text-[12px] font-bold border shadow-sm bg-blue-50 text-blue-700">
                            {salary.level_standardized.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-6 px-6 text-right">
                          <span className="text-[20px] font-extrabold text-[#0369A1] tracking-tight">
                            {salary.currency} {(salary.total_compensation / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <h2 className="text-[20px] font-bold text-[#222222] tracking-tight mb-5">Top Tech Companies</h2>
            <div className="bg-[#FFFFFF] border border-[#EBEBEB] rounded-2xl shadow-sm overflow-hidden">
              <div className="flex flex-col divide-y divide-[#EBEBEB]">
                {companies.map(c => (
                  <Link key={c.slug} className="group p-5 hover:bg-[#F9F9F9] transition-colors duration-200 flex items-center justify-between" href={`/companies/${c.slug}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-[15px] text-[#222222] group-hover:text-[#FF5A5F] transition-colors truncate capitalize">
                          {c.name}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F7F7F7] text-[#717171] border border-[#EBEBEB]">
                          Hiring
                        </span>
                      </div>
                      <span className="text-[13px] text-[#717171] font-medium">Technology</span>
                    </div>
                    <div className="text-[#A0A0A0] group-hover:text-[#FF5A5F] group-hover:translate-x-1 transition-transform duration-300">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            
            <div className="mt-6 bg-gradient-to-br from-[#222222] to-[#484848] rounded-2xl p-6 text-center shadow-md">
              <h3 className="text-[16px] font-bold text-white mb-2">Help the Community</h3>
              <p className="text-[13px] text-gray-300 mb-5 leading-relaxed">
                Share your anonymized compensation details to help others negotiate better offers.
              </p>
              <Link className="block w-full bg-white text-[#222222] py-3 rounded-xl text-[14px] font-bold hover:bg-gray-100 transition-colors shadow-sm" href="/salaries">
                Contribute Salary
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
