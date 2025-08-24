import { ethers } from "ethers";
import { config } from "../config.js";

function getProvider() {
  const url = config.EVM_RPC ?? "https://rpc.ankr.com/eth";
  return new ethers.JsonRpcProvider(url);
}

export async function getEthBalance(address: string) {
  const provider = getProvider();
  const balance = await provider.getBalance(address);
  return {
    address,
    wei: balance.toString(),
    eth: ethers.formatEther(balance),
  };
}
