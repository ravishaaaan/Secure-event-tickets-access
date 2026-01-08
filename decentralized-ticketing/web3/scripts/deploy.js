const hre = require("hardhat");

async function main() {
  console.log("Deploying contract... please wait.");

  // 1. Get the contract factory
  const EventTicket = await hre.ethers.getContractFactory("EventTicket");

  // 2. Deploy the contract
  const ticket = await EventTicket.deploy();

  // 3. Wait for deployment to finish
  await ticket.waitForDeployment();

  console.log("-----------------------------------------------");
  console.log("✅ Soulbound Contract Deployed Successfully!");
  console.log("📜 Contract Address:", ticket.target);
  console.log("-----------------------------------------------");
  console.log("Save this address! You will need it for the Backend.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});