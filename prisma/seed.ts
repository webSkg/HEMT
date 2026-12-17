import { prisma } from "../src/lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  const email = process.env.ADMIN_SEED_EMAIL;
  const password = process.env.ADMIN_SEED_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD before seeding.");
  if (password.length < 16) throw new Error("ADMIN_SEED_PASSWORD must be at least 16 characters. Set a new, unique password before seeding.");
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { email: normalizedEmail },
    update: { passwordHash, active: true, role: "SUPER_ADMIN" },
    create: {
      name: "HEMT Super Administrator",
      email: normalizedEmail,
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "organization" },
    update: {},
    create: {
      key: "organization",
      value: {
        name: "Health and Educational Management Trust",
        shortName: "HEMT",
        registrationNumber: "",
        email: "contact@hemt.org",
        phone: "",
        address: "",
      },
    },
  });

  const causes = [
    ["Education for every child", "education-for-every-child", "Help children access quality learning, school resources, books, uniforms, and safe pathways to opportunity."],
    ["Clean water for communities", "clean-water-for-communities", "Support safe drinking water access, community water points, sanitation awareness, and hygiene initiatives."],
    ["Community health access", "community-health-access", "Support preventive care, health awareness, screenings, referrals, and essential treatment support."],
    ["Women empowerment", "women-empowerment", "Advance women's livelihoods through skills training, enterprise support, mentoring, and financial independence."],
    ["Disaster relief", "disaster-relief", "Provide emergency essentials and practical recovery support to families affected by disasters and floods."],
    ["Zero hunger support", "zero-hunger-support", "Help families and vulnerable communities access nutritious meals and essential food supplies."],
    ["Medical aid", "medical-aid", "Assist people facing medical hardship with basic care, referral support, medicines, and treatment access."],
    ["Livelihood development", "livelihood-development", "Equip individuals and families with practical skills and sustainable livelihood opportunities."],
  ] as const;

  for (const [title, slug, description] of causes) {
    await prisma.cause.upsert({
      where: { slug },
      update: {},
      create: {
        title,
        slug,
        description,
        publishStatus: "PUBLISHED",
        targetAmount: 500000,
        raisedAmount: 0,
        beneficiaries: 0,
        status: "ACTIVE",
      },
    });
  }

  const programs = [
    ["Education", "education", "Learning support, school partnerships, mentorship, and educational resources."],
    ["Health", "health", "Community health awareness, screening support, and care access initiatives."],
    ["Livelihoods", "livelihoods", "Skills training, enterprise mentoring, and self-reliance programmes."],
  ] as const;

  for (const [title, slug, description] of programs) {
    await prisma.program.upsert({
      where: { slug },
      update: {},
      create: { title, slug, description, publishStatus: "PUBLISHED" },
    });
  }

  const pages = [
    ["Home", "home", "Health and Educational Management Trust is committed to dignity, opportunity, and community-led change."],
    ["About", "about", "Learn about HEMT's story, mission, vision, and community impact."],
    ["Our Story", "our-story", "A purpose-driven journey of education, health, and livelihood support."],
    ["Mission and Vision", "mission-vision", "A clear mission for lasting change and a vision of dignified opportunity."],
    ["Our Team", "our-team", "Meet the trustees, team members, partners, and volunteers behind HEMT."],
    ["Our Impact", "our-impact", "Transparent outcomes and community progress across HEMT programmes."],
    ["Contact", "contact", "Connect with Health and Educational Management Trust."],
  ] as const;

  for (const [title, slug, content] of pages) {
    await prisma.page.upsert({
      where: { slug },
      update: {},
      create: { title, slug, content, status: "PUBLISHED" },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
