import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { SalaryIngestSchema } from '@/lib/validations';
import slugify from 'slugify';
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // 1. Pydantic/Zod Validation
    const parsed = SalaryIngestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation Error', details: parsed.error.format() }, { status: 400 });
    }
    
    const data = parsed.data;
    
    // 2. Normalisation
    // company: always lowercase + trimmed
    const normalizedCompany = data.company.toLowerCase().trim();
    const companySlug = slugify(normalizedCompany, { lower: true, strict: true });
    
    // 3. TC calculation
    // RULE: total_compensation is ALWAYS computed server-side. base + (bonus ?? 0) + (stock ?? 0)
    const bonus = data.bonus ?? 0;
    const stock = data.stock ?? 0;
    const total_compensation = data.base_salary + bonus + stock;

    // 4. Source & Confidence
    let confidence_score = data.confidence_score ?? 1.0;
    if (data.source === 'SCRAPED') {
      confidence_score = Math.max(confidence_score, 0.5); // Floor of 0.5
    }
    const is_verified = confidence_score >= 0.4;
    
    // 5. Deduplication Check
    const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
    const tenPercent = data.base_salary * 0.1;
    const minBase = data.base_salary - tenPercent;
    const maxBase = data.base_salary + tenPercent;

    const duplicate = await prisma.salary.findFirst({
      where: {
        company_slug: companySlug,
        role: data.role,
        level_standardized: data.level_standardized,
        location: data.location,
        base_salary: {
          gte: Math.floor(minBase),
          lte: Math.ceil(maxBase),
        },
        submitted_at: {
          gte: fortyEightHoursAgo,
        }
      }
    });

    if (duplicate) {
      return NextResponse.json({ message: 'Duplicate record skipped', id: duplicate.id }, { status: 200 });
    }

    // Ensure Company exists
    const companyRecord = await prisma.company.upsert({
      where: { slug: companySlug },
      update: {},
      create: {
        name: normalizedCompany,
        slug: companySlug,
      }
    });

    // 6. Ingest
    const newSalary = await prisma.salary.create({
      data: {
        company: normalizedCompany,
        company_slug: companySlug,
        companyId: companyRecord.id,
        role: data.role,
        level_standardized: data.level_standardized,
        location: data.location,
        currency: data.currency,
        experience_years: data.experience_years,
        base_salary: data.base_salary,
        bonus,
        stock,
        total_compensation,
        source: data.source,
        confidence_score,
        is_verified,
      }
    });

    // 7. Static Page Regeneration (ISR)
    revalidatePath('/salaries');
    revalidatePath(`/companies/${companySlug}`);

    return NextResponse.json({ message: 'Success', id: newSalary.id }, { status: 201 });
    
  } catch (error: any) {
    console.error('Ingest error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
