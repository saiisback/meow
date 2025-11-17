"use client";

import { useState } from "react";
import { useWallet } from "@/contexts/WalletContext";
import { getPetNFTContract, getCoParentGameContract } from "@/utils/web3";

export default function RegisterScreen({ onBack, onSuccess }) {
  const { account } = useWallet();
  const [petName, setPetName] = useState("");
  const [parent2Address, setParent2Address] = useState("");
  const [tokenURI, setTokenURI] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!petName.trim()) {
        throw new Error("Pet name is required");
      }
      if (!parent2Address.trim()) {
        throw new Error("Co-parent address is required");
      }
      if (!tokenURI.trim()) {
        // Use a default URI if not provided
        setTokenURI("https://dotmeow.example.com/metadata/default.json");
      }

      // Mint NFT
      const nftContract = await getPetNFTContract();
      const mintTx = await nftContract.mintPet(
        account,
        petName,
        tokenURI || "https://dotmeow.example.com/metadata/default.json"
      );
      
      // Wait for transaction and get receipt
      const receipt = await mintTx.wait();
      
      // Get the token ID from the event
      // PetCreated event: event PetCreated(uint256 indexed tokenId, address indexed owner, string name)
      let tokenId = null;
      if (receipt.logs) {
        const iface = nftContract.interface;
        for (const log of receipt.logs) {
          try {
            const parsedLog = iface.parseLog(log);
            if (parsedLog && parsedLog.name === "PetCreated") {
              tokenId = Number(parsedLog.args.tokenId);
              break;
            }
          } catch (e) {
            // Not the event we're looking for
          }
        }
      }
      
      // Fallback: get total supply (last minted token)
      if (!tokenId) {
        const totalSupply = await nftContract.totalSupply();
        tokenId = Number(totalSupply);
      }

      // Register pet in game contract
      const gameContract = await getCoParentGameContract();
      const registerTx = await gameContract.registerPet(tokenId, parent2Address);
      await registerTx.wait();

      onSuccess();
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message || "Failed to register pet");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-xl p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Register New Pet</h2>
      
      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Pet Name</label>
          <input
            type="text"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="Fluffy"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Co-Parent Address
          </label>
          <input
            type="text"
            value={parent2Address}
            onChange={(e) => setParent2Address(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="0x..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Token URI (Optional)
          </label>
          <input
            type="text"
            value={tokenURI}
            onChange={(e) => setTokenURI(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="https://..."
          />
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="flex space-x-2">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg transition disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </div>
      </form>
    </div>
  );
}

