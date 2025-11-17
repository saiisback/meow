"use client";

import { useState } from "react";
import { useWallet } from "@/contexts/WalletContext";
import { getPetNFTContract, getCoParentGameContract } from "@/utils/web3";
import Image from "next/image";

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
    <div className="min-h-screen pixel-grid flex items-center justify-center py-8">
      <div className="retro-panel p-10 max-w-lg w-full mx-4 relative overflow-hidden">
        <div className="retro-decorations"></div>
        
        <div className="text-center mb-8">
          <div className="relative mb-6">
            <div className="w-24 h-24 mx-auto mb-6 bg-storm-700 border-4 border-polkadot-white flex items-center justify-center animate-retro-float overflow-hidden">
              <Image
                src="/CatPackPaid/Sprites/Classical/Individual/Excited.png"
                alt="New Pet"
                width={70}
                height={70}
                style={{ imageRendering: 'pixelated' }}
                className="scale-125"
              />
            </div>
          </div>
          <h2 className="font-retro text-4xl font-bold text-foreground mb-3">
            CREATE NEW PET
          </h2>
          <p className="text-muted font-game text-lg">
            BRING YOUR VIRTUAL COMPANION TO LIFE AND START CO-PARENTING!
          </p>
        </div>
      
      <form onSubmit={handleRegister} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-foreground mb-2 font-retro">
            PET NAME
          </label>
          <input
            type="text"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            className="w-full px-4 py-3 retro-input font-medium"
            placeholder="FLUFFY, WHISKERS, PRINCESS..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-foreground mb-2 font-retro">
            CO-PARENT WALLET ADDRESS
          </label>
          <input
            type="text"
            value={parent2Address}
            onChange={(e) => setParent2Address(e.target.value)}
            className="w-full px-4 py-3 retro-input font-game text-sm"
            placeholder="0X..."
            required
          />
          <p className="text-xs text-muted mt-1 font-game">
            YOUR CO-PARENT WILL BE ABLE TO CARE FOR THIS PET TOO
          </p>
        </div>

        <div>
          <label className="block text-sm font-bold text-foreground mb-2 font-retro">
            TOKEN URI (OPTIONAL)
          </label>
          <input
            type="text"
            value={tokenURI}
            onChange={(e) => setTokenURI(e.target.value)}
            className="w-full px-4 py-3 retro-input font-game"
            placeholder="HTTPS://YOUR-METADATA-URL..."
          />
          <p className="text-xs text-muted mt-1 font-game">
            LEAVE EMPTY TO USE DEFAULT PET METADATA
          </p>
        </div>

        {error && (
          <div className="retro-panel p-4 bg-polkadot-pink border-4 border-polkadot-white">
            <div className="flex items-center gap-2 text-white">
              <div className="w-4 h-4 bg-white"></div>
              <span className="font-game font-medium">ERROR: {error.toUpperCase()}</span>
            </div>
          </div>
        )}

            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 retro-button btn-muted py-4 px-6 font-semibold"
              >
                <span className="mr-2">←</span>
                BACK
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 retro-button btn-primary py-4 px-6 font-bold disabled:opacity-50 animate-neon"
              >
                {loading ? (
                  <>
                    <span className="inline-block animate-glitch mr-2">CRTG</span>
                    CREATING PET...
                  </>
                ) : (
                  <>
                    CREATE PET
                  </>
                )}
              </button>
            </div>
            
            <div className="text-center mt-6">
              <p className="text-sm text-muted font-game">
                YOUR PET WILL BE MINTED AS AN NFT • INVITE FRIENDS TO CO-PARENT
              </p>
            </div>
      </form>
    </div>
    </div>
  );
}
