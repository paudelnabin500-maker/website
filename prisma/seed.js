const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();
(async () => {
  await db.product.createMany({
    data: [
      { name: "VIP Rank", description: "VIP prefix, /fly in lobby, daily kit.", priceUsd: 5, commands: "lp user {player} parent add vip\nbroadcast {player} just bought VIP!" },
      { name: "Crate Keys x5", description: "Five common crate keys.", priceUsd: 3, commands: "crate give {player} common 5" },
    ],
  });
  console.log("Seeded.");
  process.exit(0);
})();
