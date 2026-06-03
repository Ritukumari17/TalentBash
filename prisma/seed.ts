import { PrismaClient } from '@prisma/client';
import slugify from 'slugify';

const prisma = new PrismaClient();

const companies = [
  'Google', 'Amazon', 'Meta', 'Microsoft', 'Flipkart', 
  'Meesho', 'Razorpay', 'NVIDIA', 'TCS', 'Infosys', 
  'Wipro', 'Zepto'
];

const roles = ['Software Engineer', 'Product Manager', 'Data Scientist', 'Engineering Manager'];
const levels = ['L3', 'L4', 'L5', 'L6', 'SDE_I', 'SDE_II', 'SDE_III', 'Staff', 'Principal'];
const locations = ['Bengaluru', 'Hyderabad', 'Pune', 'Gurugram', 'Mumbai', 'Remote'];

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomItem(arr: any[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  console.log('Seeding database...');
  
  // Create companies first
  for (const comp of companies) {
    const slug = slugify(comp, { lower: true, strict: true });
    await prisma.company.upsert({
      where: { slug },
      update: {},
      create: {
        name: comp.toLowerCase(),
        slug,
      }
    });
  }

  const allCompanies = await prisma.company.findMany();

  // Create 80 dummy salaries
  let salariesCreated = 0;
  for (let i = 0; i < 80; i++) {
    const comp = getRandomItem(allCompanies);
    const base = getRandomInt(1000000, 5000000);
    const bonus = getRandomInt(100000, 500000);
    const stock = getRandomInt(200000, 1000000);
    
    await prisma.salary.create({
      data: {
        company: comp.name,
        company_slug: comp.slug,
        companyId: comp.id,
        role: getRandomItem(roles),
        level_standardized: getRandomItem(levels),
        location: getRandomItem(locations),
        currency: 'INR',
        experience_years: getRandomInt(1, 15),
        base_salary: base,
        bonus: bonus,
        stock: stock,
        total_compensation: base + bonus + stock,
        source: 'SCRAPED',
        confidence_score: 0.85,
        is_verified: true,
      }
    });
    salariesCreated++;
  }

  console.log(`Seeded ${companies.length} companies and ${salariesCreated} salary records.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
