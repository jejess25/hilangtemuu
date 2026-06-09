import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db"
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.notification.deleteMany().catch(() => {});
  await prisma.message.deleteMany().catch(() => {});
  await prisma.match.deleteMany().catch(() => {});
  await prisma.claim.deleteMany().catch(() => {});
  await prisma.report.deleteMany().catch(() => {});
  await prisma.user.deleteMany().catch(() => {});

  // Create Users
  const passwordHash = await bcrypt.hash("password123", 10);
  const adminHash = await bcrypt.hash("admin123", 10);

  const owner = await prisma.user.create({
    data: {
      email: "budi@example.com",
      passwordHash,
      fullName: "Budi Santoso",
      phoneNumber: "081234567890",
      role: "USER",
    },
  });

  const finder = await prisma.user.create({
    data: {
      email: "rina@example.com",
      passwordHash,
      fullName: "Rina Herawati",
      phoneNumber: "087766554433",
      role: "USER",
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: "admin@hilangtemu.com",
      passwordHash: adminHash,
      fullName: "Pak Doni Admin",
      phoneNumber: "081122334455",
      role: "ADMIN",
    },
  });

  console.log("Users created.");

  // Create mock reports
  const date1 = new Date();
  date1.setHours(date1.getHours() - 2);

  const date2 = new Date();
  date2.setDate(date2.getDate() - 1);

  // Lost report
  await prisma.report.create({
    data: {
      type: "LOST",
      reporterId: owner.id,
      title: "iPhone 13 Pro Max Blue",
      description: "Hilang di stasiun MRT Sudirman dekat tangga pintu C. Casing transparan dengan logo Apple agak lecet, retak tipis di sudut kiri bawah layar.",
      categoryId: "electronics",
      location: "Stasiun MRT Sudirman",
      dateEvent: date1,
      status: "OPEN",
      photoUrls: "https://images.unsplash.com/photo-1639490982385-e159f359e4a2?q=80&w=400",
    },
  });

  // Found report
  await prisma.report.create({
    data: {
      type: "FOUND",
      reporterId: finder.id,
      title: "iPhone 13 Pro Max",
      description: "Ditemukan tergeletak di kursi tunggu Stasiun MRT Sudirman peron 2. Layar masih menyala, casing berwarna biru dengan casing bening, terkunci sandi.",
      categoryId: "electronics",
      location: "Stasiun MRT Sudirman",
      dateEvent: date1,
      status: "OPEN",
      photoUrls: "https://images.unsplash.com/photo-1639490982385-e159f359e4a2?q=80&w=400",
      verificationQuestion: "Apa gambar wallpaper lockscreen HP ini?",
    },
  });

  // Another lost report
  await prisma.report.create({
    data: {
      type: "LOST",
      reporterId: owner.id,
      title: "Dompet Kulit Coklat Eiger",
      description: "Dompet Eiger warna coklat tua berisi KTP atas nama Budi Santoso, SIM A, dan beberapa kartu ATM Bank Mandiri / BCA.",
      categoryId: "wallets",
      location: "Area Parkir Mall Grand Indonesia",
      dateEvent: date2,
      status: "OPEN",
      photoUrls: "https://images.unsplash.com/photo-1627123424574-724758594e93?q=80&w=400",
    },
  });

  // A found key
  await prisma.report.create({
    data: {
      type: "FOUND",
      reporterId: finder.id,
      title: "Kunci Mobil Toyota Hitam",
      description: "Ditemukan kunci mobil Toyota dengan gantungan kunci karet hitam bertuliskan 'TRD Sportivo'.",
      categoryId: "keys",
      location: "Food Court Grand Indonesia",
      dateEvent: date2,
      status: "OPEN",
      photoUrls: "https://images.unsplash.com/photo-1605557626697-2e87166a88f9?q=80&w=400",
      verificationQuestion: "Gantungan kunci tambahan apa yang ada selain karet TRD?",
    },
  });

  console.log("Mock reports created.");
  console.log("Database seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
