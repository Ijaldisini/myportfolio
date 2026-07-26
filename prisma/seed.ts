import "dotenv/config";
import { seedHero } from './seed/hero.seed';
import { seedAbout } from './seed/about.seed';

async function main() {
  await seedHero();
  await seedAbout();
}

main()
  .then(() => {
    console.log('Database seeded.');
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
