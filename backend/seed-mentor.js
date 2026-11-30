const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('mentor123', 10);
  
  const mentor = await prisma.mentor.upsert({
    where: { email: 'mentor@lavogan.com' },
    update: {},
    create: {
      name: 'Budi Mentor',
      email: 'mentor@lavogan.com',
      password: hashedPassword,
    },
  });
  
  console.log('Mentor seeded:', mentor);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
