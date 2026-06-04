import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Salary } from '@prisma/client';

function getMedian(salaries: Salary[], field: 'base_salary' | 'bonus' | 'stock' | 'total_compensation') {
  if (salaries.length === 0) return 0;
  const sorted = salaries.map(s => s[field]).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 
    ? sorted[mid] 
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id1 = searchParams.get('id1');
    const id2 = searchParams.get('id2');
    
    let record1, record2;

    // Support comparing specific salary IDs
    if (id1 && id2) {
      record1 = await prisma.salary.findUnique({ where: { id: id1 } });
      record2 = await prisma.salary.findUnique({ where: { id: id2 } });
      if (record1 && record2) {
        record1 = {
          ...record1,
          data_points: 1
        };
        record2 = {
          ...record2,
          data_points: 1
        };
      }
    } else {
      // Support comparing median metrics for companies
      const company1 = searchParams.get('company1');
      const company2 = searchParams.get('company2');
      const role = searchParams.get('role');
      const level = searchParams.get('level');

      if (!company1 || !company2) {
        return NextResponse.json({ error: 'Missing company1/company2 or id1/id2' }, { status: 400 });
      }

      const where1: any = { company_slug: company1.toLowerCase() };
      const where2: any = { company_slug: company2.toLowerCase() };
      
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

      record1 = {
        company: company1,
        base_salary: getMedian(salaries1, 'base_salary'),
        bonus: getMedian(salaries1, 'bonus'),
        stock: getMedian(salaries1, 'stock'),
        total_compensation: getMedian(salaries1, 'total_compensation'),
        data_points: salaries1.length
      };

      record2 = {
        company: company2,
        base_salary: getMedian(salaries2, 'base_salary'),
        bonus: getMedian(salaries2, 'bonus'),
        stock: getMedian(salaries2, 'stock'),
        total_compensation: getMedian(salaries2, 'total_compensation'),
        data_points: salaries2.length
      };
    }

    if (!record1 || !record2) {
      return NextResponse.json({ error: 'Records not found' }, { status: 404 });
    }

    const delta = {
      base_salary: record1.base_salary - record2.base_salary,
      bonus: record1.bonus - record2.bonus,
      stock: record1.stock - record2.stock,
      total_compensation: record1.total_compensation - record2.total_compensation,
    };

    return NextResponse.json({ record1, record2, delta });
  } catch (error) {
    console.error('Compare Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
