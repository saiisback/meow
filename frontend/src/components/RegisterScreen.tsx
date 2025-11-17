"use client";

import { useState } from "react";
import { useWallet } from "@/contexts/WalletContext";
import { getPetNFTContract, getCoParentGameContract } from "@/utils/web3";

interface RegisterScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export default function RegisterScreen({ onBack, onSuccess }: RegisterScreenProps) {
  const { account } = useWallet();
  const [petName, setPetName] = useState("");
  const [parent2Address, setParent2Address] = useState("");
  const [tokenURI, setTokenURI] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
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
      if (!account) {
        throw new Error("Wallet not connected");
      }

      const uri = tokenURI.trim() || "https://dotmeow.example.com/metadata/default.json";

      // Mint NFT
      const nftContract = await getPetNFTContract();
      const mintTx = await nftContract.mintPet(account, petName, uri);
      
      // Wait for transaction and get receipt
      const receipt = await mintTx.wait();
      
      // Get the token ID from the event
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
    } catch (err: any) {
      console.error("Registration error:", err);
      setError(err.message || "Failed to register pet");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cute-card p-8 max-w-lg mx-auto relative overflow-hidden">
      <div className="absolute top-4 right-4 text-4xl opacity-20">✨</div>
      
      <div className="text-center mb-6">
        <div className="text-6xl mb-4 animate-bounce">🐱</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Fredoka, cursive'}}>
          Create New Pet
        </h2>
        <p className="text-gray-600">Bring your virtual companion to life</p>
      </div>
      
      <form onSubmit={handleRegister} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            🏷️ Pet Name
          </label>
          <input
            type="text"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            className="w-full px-4 py-3 cute-input font-medium"
            placeholder="Fluffy, Whiskers, Princess..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            👥 Co-Parent Wallet Address
          </label>
          <input
            type="text"
            value={parent2Address}
            onChange={(e) => setParent2Address(e.target.value)}
            className="w-full px-4 py-3 cute-input font-mono text-sm"
            placeholder="0x..."
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Your co-parent will be able to care for this pet too
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            🖼️ Token URI (Optional)
          </label>
          <input
            type="text"
            value={tokenURI}
            onChange={(e) => setTokenURI(e.target.value)}
            className="w-full px-4 py-3 cute-input"
            placeholder="https://your-metadata-url..."
          />
          <p className="text-xs text-gray-500 mt-1">
            Leave empty to use default cat metadata
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-2xl">
            <div className="flex items-center gap-2">
              <span>❌</span>
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 cute-button bg-gray-100 text-gray-700 hover:bg-gray-200 py-3 px-4 font-semibold border-2 border-gray-200"
          >
            <span className="mr-2">←</span>
            Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 cute-button polkadot-primary py-3 px-4 font-bold disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="inline-block animate-spin mr-2">🔄</span>
                Creating Magic...
              </>
            ) : (
              <>
                <span className="mr-2">✨</span>
                Create Pet
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
