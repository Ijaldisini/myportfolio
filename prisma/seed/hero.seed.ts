import { prisma } from "@/lib/prisma/client";

export async function seedHero() {
  const hero = await prisma.hero.findFirst();

  if (hero) {
    return;
  }

  await prisma.hero.create({
    data: {
      title: "Hi, I'm Raditya",
      subtitle: "Full Stack Developer",
      description:
        "I build modern, scalable, and user-friendly web applications.",
      githubUrl: "https://github.com/yourusername",
      linkedinUrl: "https://linkedin.com/in/yourusername",
      instagramUrl: "https://instagram.com/yourusername",
      primaryCta: "View Projects",
      secondaryCta: "Download CV",
      heroImageUrl: "/images/hero.png",
    },
  });
}