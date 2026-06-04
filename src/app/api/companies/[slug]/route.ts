import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const normalizedSlug = slug.toLowerCase();

    const company = await prisma.company.findUnique({
      where: { slug: normalizedSlug }
    });

    if (!company) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 });
    }

    const salaries = await prisma.salary.findMany({
      where: { company_slug: normalizedSlug },
      orderBy: { submitted_at: 'desc' }
    });

    // Calculate median compensation
    let median_compensation = 0;
    if (salaries.length > 0) {
      const sortedTcs = salaries.map(s => s.total_compensation).sort((a, b) => a - b);
      const mid = Math.floor(sortedTcs.length / 2);
      median_compensation = sortedTcs.length % 2 !== 0 
        ? sortedTcs[mid] 
        : Math.round((sortedTcs[mid - 1] + sortedTcs[mid]) / 2);
    }

    // Calculate level distribution
    const levelDistribution: Record<string, number> = {};
    salaries.forEach(s => {
      const level = s.level_standardized;
      levelDistribution[level] = (levelDistribution[level] || 0) + 1;
    });

    return NextResponse.json(
      {
        company,
        stats: {
          total_salaries: salaries.length,
          median_compensation,
          level_distribution: levelDistribution,
        },
        salaries
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400'
        }
      }
    );

  } catch (error) {
    console.error('Error fetching company details:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
