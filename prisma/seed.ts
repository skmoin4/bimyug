import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

// Sample course catalogue. Edit these from the admin panel (Courses) once real details are available.
const courses = [
  {
    slug: "bim-architecture",
    title: "BIM for Architecture",
    discipline: "Architecture",
    tagline: "Model, document and present buildings in Revit from concept to construction drawings.",
    tools: ["Autodesk Revit", "AutoCAD", "Navisworks", "Enscape"],
    modules: [
      { title: "BIM fundamentals", points: ["What BIM is and how projects use it", "Revit interface and project setup", "Levels, grids and views"] },
      { title: "Architectural modelling", points: ["Walls, floors, roofs and ceilings", "Doors, windows and curtain walls", "Stairs, ramps and railings"] },
      { title: "Families and detailing", points: ["Loadable and in-place families", "Annotation, tags and schedules", "Detail views and callouts"] },
      { title: "Documentation and presentation", points: ["Sheets and title blocks", "Rendering and walkthroughs", "Clash review in Navisworks"] },
    ],
  },
  {
    slug: "bim-structure",
    title: "BIM for Structure",
    discipline: "Civil / Structure",
    tagline: "Build structural models, reinforcement and drawings for RCC and steel buildings.",
    tools: ["Revit Structure", "AutoCAD", "Navisworks"],
    modules: [
      { title: "Structural modelling basics", points: ["Grids, levels and structural templates", "Columns, beams and foundations", "Slabs and structural walls"] },
      { title: "Reinforcement", points: ["Rebar modelling", "Bar bending schedules", "Detailing standards"] },
      { title: "Steel structures", points: ["Steel framing", "Connections", "Trusses and bracing"] },
      { title: "Coordination and drawings", points: ["Linking architectural models", "Clash detection", "General arrangement and detail sheets"] },
    ],
  },
  {
    slug: "electrical-mep-design",
    title: "Electrical MEP Design",
    discipline: "Electrical",
    tagline: "Design building electrical systems: load calculation, lighting, power and panel schedules.",
    tools: ["AutoCAD", "Revit MEP", "DIALux"],
    modules: [
      { title: "Electrical design basics", points: ["Codes and standards", "Load estimation", "Single line diagrams"] },
      { title: "Lighting design", points: ["Lux level calculation", "Lighting layouts", "DIALux simulation"] },
      { title: "Power distribution", points: ["Cable sizing and voltage drop", "Panel and DB schedules", "Earthing and lightning protection"] },
      { title: "Electrical modelling in Revit", points: ["Cable trays and conduits", "Circuits and panels", "Coordination with other services"] },
    ],
  },
  {
    slug: "hvac-mep-design",
    title: "HVAC Design & Drafting",
    discipline: "Mechanical",
    tagline: "Heat load calculation, duct and pipe design, equipment selection and HVAC drawings.",
    tools: ["AutoCAD", "Revit MEP", "HAP"],
    modules: [
      { title: "HVAC fundamentals", points: ["Psychrometry", "Types of air-conditioning systems", "Codes and standards"] },
      { title: "Heat load calculation", points: ["Manual calculation method", "HAP software", "Equipment selection"] },
      { title: "Duct and pipe design", points: ["Duct sizing methods", "Chilled water piping", "Static pressure and pump head"] },
      { title: "HVAC modelling in Revit", points: ["Duct and pipe systems", "Mechanical equipment families", "Shop drawings"] },
    ],
  },
  {
    slug: "plumbing-fire-fighting-design",
    title: "Plumbing & Fire Fighting Design",
    discipline: "Plumbing / Fire",
    tagline: "Water supply, drainage and fire protection system design with drawings and schedules.",
    tools: ["AutoCAD", "Revit MEP"],
    modules: [
      { title: "Plumbing design", points: ["Water demand calculation", "Water supply systems", "Drainage and vent systems"] },
      { title: "Fire fighting design", points: ["Hydrant and sprinkler systems", "Pump room design", "Hydraulic calculation"] },
      { title: "Modelling and drawings", points: ["Piping systems in Revit", "Schedules and quantities", "Coordination drawings"] },
    ],
  },
  {
    slug: "bim-mep-coordination",
    title: "BIM MEP Coordination",
    discipline: "MEP",
    tagline: "Combine all building services in one model, resolve clashes and produce coordinated drawings.",
    tools: ["Revit MEP", "Navisworks", "BIM 360 / ACC", "Dynamo"],
    modules: [
      { title: "MEP modelling", points: ["Mechanical, electrical and plumbing systems", "Worksharing and linked models", "Levels of development (LOD)"] },
      { title: "Clash detection", points: ["Navisworks clash tests", "Clash reports", "Resolution workflow"] },
      { title: "Coordinated deliverables", points: ["Combined services drawings", "Builders work drawings", "Quantity take-off"] },
    ],
  },
];

async function main() {
  for (const [i, c] of courses.entries()) {
    await db.course.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        ...c,
        description: `${c.tagline}\n\nThis course is taught on a building project. You work through each module with the trainer, complete assignments, take tests and receive a certificate when you finish the course.`,
        duration: "3 Months",
        mode: "Online + Classroom",
        eligibility: "Diploma / Degree in the related field",
        sortOrder: i,
      },
    });
  }

  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@bimyug.com";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "Admin@123";
  await db.user.upsert({
    where: { email },
    update: {},
    create: { name: "Admin", email, role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
  });

  console.log(`Seeded ${courses.length} courses and admin user ${email}`);
}

main().finally(() => db.$disconnect());
