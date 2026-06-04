import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const company = searchParams.get('company');
    const role = searchParams.get('role');
    const level = searchParams.get('level');
    const location = searchParams.get('location');
    const currency = searchParams.get('currency');
    const q = searchParams.get('q');
    
    const sort = searchParams.get('sort') || 'recent'; // 'recent', 'tc_desc', 'tc_asc'
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    const where: Prisma.SalaryWhereInput = {};

    if (company) {
      where.company_slug = company.toLowerCase();
    }
    if (role) {
      where.role = { contains: role }; // sqlite contains is case-insensitive by default with LIKE
    }
    if (level) {
      where.level_standardized = level;
    }
    if (location) {
      where.location = { contains: location };
    }
    if (currency) {
      where.currency = currency;
    }
    if (q) {
      where.OR = [
        { company: { contains: q } },
        { role: { contains: q } },
        { location: { contains: q } }
      ];
    }

    let orderBy: Prisma.SalaryOrderByWithRelationInput = { submitted_at: 'desc' };
    if (sort === 'tc_desc') {
      orderBy = { total_compensation: 'desc' };
    } else if (sort === 'tc_asc') {
      orderBy = { total_compensation: 'asc' };
    }

    const [salaries, total] = await Promise.all([
      prisma.salary.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      prisma.salary.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        data: salaries,
        meta: {
          total,
          page,
          limit,
          totalPages,
        }
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 's-maxage=300, stale-while-revalidate=3600'
        }
      }
    );

  } catch (error) {
    console.error('Error fetching salaries:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
