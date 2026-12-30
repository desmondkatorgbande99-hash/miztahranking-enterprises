import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './lib/prisma.js';
import { ensureAiDefaults } from './services/aiEngine.js';
import { ensureStoreCatalog } from './services/storeSeed.js';

async function seedAdmin() {
  const existingCount = await prisma.adminUser.count();
  if (existingCount > 0) {
    console.log('AdminUser already exists — skipping initial admin creation.');
    return;
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@miztahranking.com')
    .trim()
    .toLowerCase();
  const name = (
    process.env.ADMIN_NAME || 'MiztahRanking Administrator'
  ).trim();
  const providedPassword = process.env.ADMIN_PASSWORD?.trim();
  const password =
    providedPassword || `MR-${crypto.randomBytes(6).toString('base64url')}!`;
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.create({
    data: { email, name, passwordHash, role: 'SUPER_ADMIN' },
  });

  console.log('Created initial administrator account:');
  console.log(`  Email: ${email}`);
  if (!providedPassword) {
    console.log(`  Temporary Password: ${password}`);
    console.log(
      '  (Save this password and update it inside the Admin Dashboard under Account Security.)',
    );
  } else {
    console.log('  Password: (from ADMIN_PASSWORD environment variable)');
  }
}

async function seedSiteContent() {
  const entries = [
    {
      key: 'hero_eyebrow',
      title: 'Hero Eyebrow',
      body: 'A VISION FOR SUSTAINABLE GROWTH',
    },
    {
      key: 'hero_lead',
      title: 'Hero Lead Statement',
      body: 'A forward-looking Nigerian enterprise developing opportunities across digital technology, personal care services, agribusiness and emerging industries.',
    },
    {
      key: 'about_intro',
      title: 'Company Overview',
      body: 'MiztahRanking Enterprises Limited is a Nigerian-owned company conceived to establish, develop and manage sustainable businesses across carefully selected sectors. Our approach is rooted in innovation, professionalism, responsible management and measurable value creation.',
    },
    {
      key: 'about_story',
      title: 'Enterprise Direction',
      body: 'Beginning with MiztahRanking Digital Tech Hub as our foundational operating division, we are building an institutional platform designed to launch, govern and scale complementary ventures that create meaningful employment and economic opportunity in Nigeria.',
    },
    {
      key: 'mission',
      title: 'Our Mission',
      body: 'To build sustainable businesses that deliver valuable products and services, create opportunities and contribute positively to the communities we serve.',
    },
    {
      key: 'vision',
      title: 'Our Vision',
      body: 'To become a respected Nigerian enterprise with a growing portfolio of successful businesses across multiple industries.',
    },
    {
      key: 'contact_email',
      title: 'Official Contact Email',
      body: 'miztahrankingenterprisesltd@gmail.com',
    },
    {
      key: 'contact_phone',
      title: 'Official Contact Phone',
      body: '+2348165291943',
    },
    {
      key: 'contact_address',
      title: 'Head Office Location',
      body: 'Benue State, Nigeria',
    },
    {
      key: 'founder_name',
      title: 'Founder & CEO Name',
      body: 'Gbande Desmond Kator',
    },
    {
      key: 'founder_role',
      title: 'Founder & CEO Title',
      body: 'Founder & Chief Executive Officer · Full-Stack Software Engineer',
    },
    {
      key: 'founder_bio',
      title: 'Founder & CEO Biography',
      body: 'Gbande Desmond Kator is a Nigerian Full-Stack Software Engineer and Entrepreneur based in Benue State, Nigeria, with 5+ years of hands-on experience designing and engineering modern web applications, scalable Node.js and TypeScript systems, and practical digital products.',
    },
    {
      key: 'founder_story',
      title: 'Founder Leadership & Vision',
      body: 'As the Founder and CEO of MiztahRanking Enterprises Limited, he leads MiztahRanking Digital Tech Hub while guiding the enterprise’s phased growth across technology, personal care services and agribusiness — bringing together technical excellence, structured product thinking and sustainable business creation.',
    },
  ];

  for (const item of entries) {
    await prisma.siteContent.upsert({
      where: { key: item.key },
      update: {},
      create: item,
    });
  }
  console.log(`Ensured ${entries.length} SiteContent entries.`);
}

async function seedBusinessesAndServices() {
  const existing = await prisma.businessDivision.findMany({
    orderBy: { sortOrder: 'asc' },
  });
  let techHub = existing.find((b) => b.name.includes('Digital Tech Hub'));
  let lounge = existing.find(
    (b) =>
      b.slug === 'hair-beauty-lounge' ||
      b.slug === 'hair-dressing-salon' ||
      b.name.includes('Hair & Beauty Lounge') ||
      b.name.includes('Hair Dressing Salon'),
  );
  let agro = existing.find(
    (b) =>
      b.slug === 'agribusiness' ||
      b.slug === 'agro-farm' ||
      b.name.includes('AgriBusiness') ||
      b.name.includes('Agro Farm'),
  );

  if (existing.length === 0) {
    techHub = await prisma.businessDivision.create({
      data: {
        slug: 'digital-tech-hub',
        name: 'MiztahRanking Digital Tech Hub',
        sector: 'Technology & Digital Solutions',
        tagline: 'Web Engineering, Software, Digital Printing & IT Services',
        description:
          'Our foundational operating division delivering modern web applications, custom software solutions, corporate printing, digital identity design and technology-driven business services.',
        websiteUrl: 'http://localhost:5174',
        status: 'ACTIVE',
        iconKey: 'code',
        sortOrder: 1,
      },
    });

    lounge = await prisma.businessDivision.create({
      data: {
        slug: 'hair-beauty-lounge',
        name: 'MiztahRanking Hair & Beauty Lounge',
        sector: 'Beauty & Personal Care',
        tagline: 'Where Style Meets Confidence · Hair Care, Grooming & Beauty',
        description:
          'A signature hair, grooming and beauty lounge focused on precision men’s grooming, bespoke women’s styling, protective braiding, scalp wellness and attentive hospitality — Where Style Meets Confidence.',
        websiteUrl: 'http://localhost:5175',
        status: 'ACTIVE',
        iconKey: 'scissors',
        sortOrder: 2,
      },
    });

    agro = await prisma.businessDivision.create({
      data: {
        slug: 'agribusiness',
        name: 'MiztahRanking AgriBusiness',
        sector: 'Agriculture & Full Value Chain',
        tagline:
          'Where Agriculture Meets Opportunity · Farming, Livestock, Inputs & Processing',
        description:
          'An integrated agricultural business ecosystem spanning poultry & livestock, agro-chemicals & fertilizers, farm machinery & tools, agricultural produce, commercial farming, agro-processing & distribution, and advisory services — Where Agriculture Meets Opportunity.',
        websiteUrl: 'http://localhost:5176',
        status: 'ACTIVE',
        iconKey: 'sprout',
        sortOrder: 3,
      },
    });

    console.log('Seeded 3 initial BusinessDivisions.');
  } else {
    if (techHub && (!techHub.slug || !techHub.websiteUrl)) {
      await prisma.businessDivision.update({
        where: { id: techHub.id },
        data: {
          slug: 'digital-tech-hub',
          ...(techHub.websiteUrl ? {} : { websiteUrl: 'http://localhost:5174' }),
        },
      });
    }
    if (lounge) {
      lounge = await prisma.businessDivision.update({
        where: { id: lounge.id },
        data: {
          slug: 'hair-beauty-lounge',
          name: 'MiztahRanking Hair & Beauty Lounge',
          tagline: 'Where Style Meets Confidence · Hair Care, Grooming & Beauty',
          description:
            'A signature hair, grooming and beauty lounge focused on precision men’s grooming, bespoke women’s styling, protective braiding, scalp wellness and attentive hospitality — Where Style Meets Confidence.',
          websiteUrl: lounge.websiteUrl || 'http://localhost:5175',
        },
      });
    }
    if (agro) {
      agro = await prisma.businessDivision.update({
        where: { id: agro.id },
        data: {
          slug: 'agribusiness',
          name: 'MiztahRanking AgriBusiness',
          sector: 'Agriculture & Full Value Chain',
          tagline:
            'Where Agriculture Meets Opportunity · Farming, Livestock, Inputs & Processing',
          description:
            'An integrated agricultural business ecosystem spanning poultry & livestock, agro-chemicals & fertilizers, farm machinery & tools, agricultural produce, commercial farming, agro-processing & distribution, and advisory services — Where Agriculture Meets Opportunity.',
          websiteUrl: agro.websiteUrl || 'http://localhost:5176',
        },
      });
    }
    console.log('Ensured slugs and updated Lounge & AgriBusiness branding.');
  }

  const serviceCount = await prisma.service.count();
  if (serviceCount === 0) {
    await prisma.service.createMany({
      data: [
        {
          title: 'Custom Web & Portal Development',
          category: 'Digital Engineering',
          description:
            'Responsive corporate websites, institutional portals, custom dashboards and full-stack web applications engineered with modern security and performance standards.',
          status: 'ACTIVE',
          sortOrder: 1,
          divisionId: techHub?.id ?? null,
        },
        {
          title: 'Business Software & Automation',
          category: 'Software Solutions',
          description:
            'Tailored internal tools, workflow automation, inventory/client portals and database-backed software designed around Nigerian business operations.',
          status: 'ACTIVE',
          sortOrder: 2,
          divisionId: techHub?.id ?? null,
        },
        {
          title: 'Corporate Printing & Brand Production',
          category: 'Printing & Design',
          description:
            'High-grade corporate stationery, banners, promotional print materials, brand collateral and visual identity assets for organizations and events.',
          status: 'ACTIVE',
          sortOrder: 3,
          divisionId: techHub?.id ?? null,
        },
        {
          title: 'Women’s Hair Styling, Braids & Extensions',
          category: 'Women’s Studio',
          description:
            'Bespoke braiding, silk press, wigs and weaves installation, bridal styling and protective hair artistry tailored to your confidence.',
          status: 'ACTIVE',
          sortOrder: 4,
          divisionId: lounge?.id ?? null,
        },
        {
          title: 'Executive Men’s Grooming & Precision Fades',
          category: 'Men’s Grooming',
          description:
            'Sharp fades, executive haircuts, beard sculpting, hot-towel grooming rituals and refined personal care.',
          status: 'ACTIVE',
          sortOrder: 5,
          divisionId: lounge?.id ?? null,
        },
        {
          title: 'Scalp Wellness & Beauty Care Treatments',
          category: 'Hair & Skin Care',
          description:
            'Restorative hair conditioning, scalp detox therapies, eyebrow grooming and holistic lounge hospitality.',
          status: 'ACTIVE',
          sortOrder: 6,
          divisionId: lounge?.id ?? null,
        },
        {
          title: 'Poultry & Livestock Production',
          category: 'Poultry & Livestock',
          description:
            'Broiler and layer production, day-old chicks, eggs, cattle, goats, sheep, pigs, animal feeds and livestock equipment.',
          status: 'ACTIVE',
          sortOrder: 7,
          divisionId: agro?.id ?? null,
        },
        {
          title: 'Agro-Chemicals, Fertilizers & Certified Seeds',
          category: 'Agro-Chemicals & Fertilizers',
          description:
            'Organic and inorganic fertilizers, herbicides, pesticides, fungicides, soil conditioners and certified seeds (subject to regulatory registration and compliance).',
          status: 'ACTIVE',
          sortOrder: 8,
          divisionId: agro?.id ?? null,
        },
        {
          title: 'Farm Machinery, Implements & Irrigation Tools',
          category: 'Machinery & Tools',
          description:
            'Tractors and attachments, ploughs, harrows, irrigation systems and pumps, sprayers, harvesting equipment and farm PPE.',
          status: 'ACTIVE',
          sortOrder: 9,
          divisionId: agro?.id ?? null,
        },
        {
          title: 'Agricultural Products & Bulk Farm Produce',
          category: 'Agricultural Produce',
          description:
            'Grains, rice, maize, cassava, yam and tubers, fruits, vegetables, poultry/livestock products, oil seeds and processed foods.',
          status: 'ACTIVE',
          sortOrder: 10,
          divisionId: agro?.id ?? null,
        },
        {
          title: 'Commercial Crop & Greenhouse Farming',
          category: 'Crop Production',
          description:
            'Open-field cultivation, greenhouse farming, commercial and organic crop operations, farm establishment and contract farming.',
          status: 'ACTIVE',
          sortOrder: 11,
          divisionId: agro?.id ?? null,
        },
        {
          title: 'Agro-Processing, Storage & Distribution',
          category: 'Processing & Logistics',
          description:
            'Food processing and packaging, grain milling, climate-safe storage, wholesale supply and farm-to-market distribution.',
          status: 'ACTIVE',
          sortOrder: 12,
          divisionId: agro?.id ?? null,
        },
        {
          title: 'Agricultural Consultancy, Soil Testing & Support',
          category: 'Agricultural Services',
          description:
            'Farm consultancy, farmer training, mechanization services, soil testing, crop advisory and agricultural sourcing/procurement.',
          status: 'ACTIVE',
          sortOrder: 13,
          divisionId: agro?.id ?? null,
        },
      ],
    });
    console.log('Seeded initial Services.');
  } else {
    if (lounge) {
      const loungeServiceCount = await prisma.service.count({
        where: { divisionId: lounge.id },
      });
      if (loungeServiceCount <= 1) {
        await prisma.service.deleteMany({
          where: {
            divisionId: lounge.id,
            title: 'Professional Hair Styling & Care',
          },
        });
        await prisma.service.createMany({
          data: [
            {
              title: 'Women’s Hair Styling, Braids & Extensions',
              category: 'Women’s Studio',
              description:
                'Bespoke braiding, silk press, wigs and weaves installation, bridal styling and protective hair artistry tailored to your confidence.',
              status: 'ACTIVE',
              sortOrder: 4,
              divisionId: lounge.id,
            },
            {
              title: 'Executive Men’s Grooming & Precision Fades',
              category: 'Men’s Grooming',
              description:
                'Sharp fades, executive haircuts, beard sculpting, hot-towel grooming rituals and refined personal care.',
              status: 'ACTIVE',
              sortOrder: 5,
              divisionId: lounge.id,
            },
            {
              title: 'Scalp Wellness & Beauty Care Treatments',
              category: 'Hair & Skin Care',
              description:
                'Restorative hair conditioning, scalp detox therapies, eyebrow grooming and holistic lounge hospitality.',
              status: 'ACTIVE',
              sortOrder: 6,
              divisionId: lounge.id,
            },
          ],
        });
      }
    }
    if (agro) {
      const agroServiceCount = await prisma.service.count({
        where: { divisionId: agro.id },
      });
      if (agroServiceCount <= 1) {
        await prisma.service.deleteMany({
          where: {
            divisionId: agro.id,
            title: 'Crop Production & Agribusiness Supply',
          },
        });
        await prisma.service.createMany({
          data: [
            {
              title: 'Poultry & Livestock Production',
              category: 'Poultry & Livestock',
              description:
                'Broiler and layer production, day-old chicks, eggs, cattle, goats, sheep, pigs, animal feeds and livestock equipment.',
              status: 'ACTIVE',
              sortOrder: 7,
              divisionId: agro.id,
            },
            {
              title: 'Agro-Chemicals, Fertilizers & Certified Seeds',
              category: 'Agro-Chemicals & Fertilizers',
              description:
                'Organic and inorganic fertilizers, herbicides, pesticides, fungicides, soil conditioners and certified seeds (subject to regulatory registration and compliance).',
              status: 'ACTIVE',
              sortOrder: 8,
              divisionId: agro.id,
            },
            {
              title: 'Farm Machinery, Implements & Irrigation Tools',
              category: 'Machinery & Tools',
              description:
                'Tractors and attachments, ploughs, harrows, irrigation systems and pumps, sprayers, harvesting equipment and farm PPE.',
              status: 'ACTIVE',
              sortOrder: 9,
              divisionId: agro.id,
            },
            {
              title: 'Agricultural Products & Bulk Farm Produce',
              category: 'Agricultural Produce',
              description:
                'Grains, rice, maize, cassava, yam and tubers, fruits, vegetables, poultry/livestock products, oil seeds and processed foods.',
              status: 'ACTIVE',
              sortOrder: 10,
              divisionId: agro.id,
            },
            {
              title: 'Commercial Crop & Greenhouse Farming',
              category: 'Crop Production',
              description:
                'Open-field cultivation, greenhouse farming, commercial and organic crop operations, farm establishment and contract farming.',
              status: 'ACTIVE',
              sortOrder: 11,
              divisionId: agro.id,
            },
            {
              title: 'Agro-Processing, Storage & Distribution',
              category: 'Processing & Logistics',
              description:
                'Food processing and packaging, grain milling, climate-safe storage, wholesale supply and farm-to-market distribution.',
              status: 'ACTIVE',
              sortOrder: 12,
              divisionId: agro.id,
            },
            {
              title: 'Agricultural Consultancy, Soil Testing & Support',
              category: 'Agricultural Services',
              description:
                'Farm consultancy, farmer training, mechanization services, soil testing, crop advisory and agricultural sourcing/procurement.',
              status: 'ACTIVE',
              sortOrder: 13,
              divisionId: agro.id,
            },
          ],
        });
      }
    }
  }

  return { techHub, lounge, agro };
}

async function seedProjects(divisions: {
  techHub?: { id: string };
  agro?: { id: string };
}) {
  const count = await prisma.project.count();
  if (count === 0) {
    await prisma.project.createMany({
      data: [
        {
          title: 'MiztahRanking Digital Platform & CMS',
          sector: 'Digital Technology',
          location: 'Benue State, Nigeria',
          year: '2026',
          description:
            'Design and engineering of MiztahRanking Enterprises Limited’s unified corporate web platform, complete with a custom database-backed content management dashboard.',
          status: 'ACTIVE',
          featured: true,
          divisionId: divisions.techHub?.id ?? null,
        },
        {
          title: 'SME Digital Identity & Print Suite',
          sector: 'Digital Tech Hub',
          location: 'Nigeria',
          year: '2025',
          description:
            'End-to-end web presence, brand collateral design and print production rollout supporting emerging local businesses and community initiatives.',
          status: 'ACTIVE',
          featured: true,
          divisionId: divisions.techHub?.id ?? null,
        },
        {
          title: 'AgriBusiness Value-Chain & Field Operations',
          sector: 'AgriBusiness',
          location: 'Benue State, Nigeria',
          year: '2026',
          description:
            'Integrated land development, livestock housing, input sourcing and full value-chain operations for MiztahRanking AgriBusiness.',
          status: 'ACTIVE',
          featured: true,
          divisionId: divisions.agro?.id ?? null,
        },
      ],
    });
    console.log('Seeded 3 initial Projects.');
    return;
  }

  // Backfill divisionId on initial seeded projects if still unassigned
  if (divisions.techHub) {
    await prisma.project.updateMany({
      where: {
        divisionId: null,
        OR: [
          { title: { contains: 'Digital Platform' } },
          { title: { contains: 'SME Digital Identity' } },
        ],
      },
      data: { divisionId: divisions.techHub.id },
    });
  }
  if (divisions.agro) {
    await prisma.project.updateMany({
      where: { divisionId: null, title: { contains: 'Agro Farm' } },
      data: { divisionId: divisions.agro.id },
    });
  }
}

async function seedNews(divisions: { techHub?: { id: string } }) {
  const posts = [
    {
      title:
        'MiztahRanking Enterprises Limited Unveils Unified Corporate Digital Platform',
      slug: 'miztahranking-unveils-corporate-platform',
      category: 'Corporate',
      excerpt:
        'Our unified corporate web presence brings together our enterprise vision, operating divisions, service catalogues and partnership channels under one roof.',
      body: 'MiztahRanking Enterprises Limited has unveiled its unified corporate website as part of our commitment to institutional clarity, transparency and growth.\n\nUniting MiztahRanking Digital Tech Hub, MiztahRanking Hair & Beauty Lounge and MiztahRanking AgriBusiness, the platform presents our multi-sector enterprise portfolio while giving partners and clients a direct channel to reach our team.',
      published: true,
      divisionId: null,
    },
    {
      title:
        'Digital Tech Hub Expands Web Engineering & Corporate Print Services',
      slug: 'digital-tech-hub-expands-services',
      category: 'Digital Tech Hub',
      excerpt:
        'Businesses and institutions can now engage MiztahRanking Digital Tech Hub for full-stack web portals, custom software and corporate printing solutions.',
      body: 'As the flagship technology arm of MiztahRanking Enterprises Limited, MiztahRanking Digital Tech Hub builds practical digital solutions for organizations looking to strengthen their digital presence.\n\nOur core capabilities span responsive web platforms, custom business software, brand identity systems and high-quality print production.',
      published: true,
      divisionId: divisions.techHub?.id ?? null,
    },
    {
      title:
        'Multi-Sector Growth: Serving Clients Across Personal Care & Agribusiness',
      slug: 'multi-sector-growth-personal-care-agribusiness',
      category: 'Strategy',
      excerpt:
        'MiztahRanking Hair & Beauty Lounge and MiztahRanking AgriBusiness deliver dedicated lifestyle grooming and integrated agricultural solutions across Benue State and Nigeria.',
      body: 'Guided by disciplined governance, MiztahRanking Enterprises Limited operates each venture on strong service and operational foundations.\n\nMiztahRanking Hair & Beauty Lounge and MiztahRanking AgriBusiness complement MiztahRanking Digital Tech Hub to serve households, institutions and commercial partners with professionalism and integrity.',
      published: true,
      divisionId: null,
    },
  ];

  for (const post of posts) {
    await prisma.newsPost.upsert({
      where: { slug: post.slug },
      update: {
        excerpt: post.excerpt,
        body: post.body,
        ...(post.divisionId ? { divisionId: post.divisionId } : {}),
      },
      create: post,
    });
  }
  console.log(`Ensured ${posts.length} NewsPosts.`);
}

async function seedOpportunities(divisions: {
  techHub?: { id: string };
  lounge?: { id: string };
  agro?: { id: string };
}) {
  const count = await prisma.opportunity.count();
  if (count === 0) {
    await prisma.opportunity.createMany({
      data: [
        {
          title: 'Technology & Software Delivery Partnerships',
          category: 'Strategic Partnership',
          summary:
            'Collaborate with MiztahRanking Digital Tech Hub on web platforms, institutional portals and digital transformation engagements.',
          details:
            'We welcome proposals from organizations, agencies, schools and startups seeking reliable web engineering, custom internal tools or co-delivery technology partnerships.',
          status: 'ACTIVE',
          sortOrder: 1,
          divisionId: divisions.techHub?.id ?? null,
        },
        {
          title: 'Corporate Printing & Brand Collateral Supply',
          category: 'Commercial Services',
          summary:
            'Bulk corporate printing, event materials, stationery and brand production contracts for businesses and institutions.',
          details:
            'Engage our Digital Tech Hub print desk for recurring corporate print supply, branded packaging and event collateral with dependable turnaround.',
          status: 'ACTIVE',
          sortOrder: 2,
          divisionId: divisions.techHub?.id ?? null,
        },
        {
          title: 'AgriBusiness Supply, Contract Farming & Outgrower Partnerships',
          category: 'AgriBusiness Ecosystem',
          summary:
            'Collaborate across poultry/livestock, agricultural produce aggregation, input supply, mechanization and contract farming.',
          details:
            'We welcome structured dialogue with landowners, commercial buyers, input manufacturers, equipment suppliers and outgrower farmers in Benue State and across Nigeria.',
          status: 'ACTIVE',
          sortOrder: 3,
          divisionId: divisions.agro?.id ?? null,
        },
        {
          title: 'Master Stylists, Barbers & Beauty Talent Applications',
          category: 'Lounge Talent',
          summary:
            'Join the precision grooming, styling and beauty care team at MiztahRanking Hair & Beauty Lounge.',
          details:
            'Experienced barbers, hair stylists, braiders, lash/brow specialists and lounge hosts in Benue State are welcome to submit applications and portfolios.',
          status: 'ACTIVE',
          sortOrder: 4,
          divisionId: divisions.lounge?.id ?? null,
        },
      ],
    });
    console.log('Seeded 3 initial Opportunities.');
    return;
  }

  if (divisions.techHub) {
    await prisma.opportunity.updateMany({
      where: {
        divisionId: null,
        OR: [
          { title: { contains: 'Technology' } },
          { title: { contains: 'Corporate Printing' } },
        ],
      },
      data: { divisionId: divisions.techHub.id },
    });
  }
  if (divisions.agro) {
    await prisma.opportunity.updateMany({
      where: { divisionId: null, title: { contains: 'Agribusiness' } },
      data: { divisionId: divisions.agro.id },
    });
  }
  if (divisions.lounge) {
    const loungeOpp = await prisma.opportunity.count({
      where: { divisionId: divisions.lounge.id },
    });
    if (loungeOpp === 0) {
      await prisma.opportunity.create({
        data: {
          title: 'Master Stylists, Barbers & Beauty Talent Applications',
          category: 'Lounge Talent',
          summary:
            'Join the precision grooming, styling and beauty care team at MiztahRanking Hair & Beauty Lounge.',
          details:
            'Experienced barbers, hair stylists, braiders, lash/brow specialists and lounge hosts in Benue State are welcome to submit applications and portfolios.',
          status: 'ACTIVE',
          sortOrder: 4,
          divisionId: divisions.lounge.id,
        },
      });
    }
  }
}

async function seedAiKnowledge(divisions: {
  techHub?: { id: string };
  lounge?: { id: string };
  agro?: { id: string };
}) {
  await ensureAiDefaults();
  const docCount = await prisma.aiKnowledgeDoc.count();
  if (docCount > 0) return;

  await prisma.aiKnowledgeDoc.createMany({
    data: [
      {
        title: 'Corporate Ecosystem & Sister Divisions Overview',
        category: 'POLICY',
        assistantSlug: 'corporate',
        keywords: 'parent divisions businesses ecosystem technology beauty agriculture',
        content:
          'MiztahRanking Enterprises Limited operates three dedicated divisions from Benue State, Nigeria: MiztahRanking Digital Tech Hub (web engineering, software & print), MiztahRanking Hair & Beauty Lounge (unisex grooming, styling & scalp wellness), and MiztahRanking AgriBusiness (7 integrated agricultural value-chain sectors).',
        divisionId: null,
      },
      {
        title: 'Project Quotation & Scope Process',
        category: 'FAQ',
        assistantSlug: 'digital-tech-hub',
        keywords: 'website software print quotation quote timeline proposal',
        content:
          'To prepare an accurate quotation, clients share project goals, key features or print quantities, preferred timeline, and organization details. Our engineering desk responds via miztahrankingdigitaltechhub@gmail.com or +2348165291943.',
        divisionId: divisions.techHub?.id ?? null,
      },
      {
        title: 'Appointment & Consultation Protocol',
        category: 'POLICY',
        assistantSlug: 'hair-beauty-lounge',
        keywords: 'appointment booking bridal styles grooming braids scalp hours price',
        content:
          'Every Lounge visit begins with a personalized look and hair-health consultation. Service fees, exact durations, and bridal group reservations are confirmed directly with our concierge via miztahrankingbeautylounge@gmail.com or +2348165291943.',
        divisionId: divisions.lounge?.id ?? null,
      },
      {
        title: 'Agro-Chemical Regulatory Compliance & Safety Policy',
        category: 'SAFETY',
        assistantSlug: 'agribusiness',
        keywords: 'fertilizer herbicide pesticide fungicide dosage spray mix chemical safety',
        content:
          'All regulated agro-chemicals and crop protection inputs are distributed subject to statutory registration and manufacturer label compliance. Never guess chemical mixing ratios—request direct agronomic advisory through miztahrankingagribusiness@gmail.com or +2348165291943.',
        divisionId: divisions.agro?.id ?? null,
      },
      {
        title: 'Seven Integrated AgriBusiness Value-Chain Sectors',
        category: 'CATALOG',
        assistantSlug: 'agribusiness',
        keywords: 'poultry livestock machinery produce grains rice maize cassava greenhouse milling soil',
        content:
          'MiztahRanking AgriBusiness spans: 1) Poultry & Livestock, 2) Agro-Chemicals & Fertilizers, 3) Farm Machinery, Implements & Tools, 4) Agricultural Products & Produce, 5) Crop Production & Farming, 6) Agro-Processing & Distribution, and 7) Agricultural Services & Support.',
        divisionId: divisions.agro?.id ?? null,
      },
    ],
  });
  console.log('Seeded default MiztahAI assistants and knowledge documents.');
}

async function main() {
  await seedAdmin();
  await seedSiteContent();
  const divisions = await seedBusinessesAndServices();
  await seedProjects(divisions);
  await seedNews(divisions);
  await seedOpportunities(divisions);
  await ensureStoreCatalog();
  await seedAiKnowledge(divisions);
  await Promise.all([
    prisma.businessDivision.updateMany({
      where: { status: { not: 'ACTIVE' } },
      data: { status: 'ACTIVE' },
    }),
    prisma.service.updateMany({
      where: { status: { not: 'ACTIVE' } },
      data: { status: 'ACTIVE' },
    }),
    prisma.project.updateMany({
      where: { status: { not: 'ACTIVE' } },
      data: { status: 'ACTIVE' },
    }),
    prisma.opportunity.updateMany({
      where: { status: { not: 'ACTIVE' } },
      data: { status: 'ACTIVE' },
    }),
  ]);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Database seed completed.');
  })
  .catch(async (err) => {
    console.error('Seed failed:', err);
    await prisma.$disconnect();
    process.exit(1);
  });
