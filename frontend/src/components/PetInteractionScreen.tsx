"use client";

import { useState, useEffect } from "react";
import { getCoParentGameContract } from "@/utils/web3";
import { FoodIcon, HeartIcon, GameControllerIcon, ClockIcon, StarIcon, PetIcon } from "./ui/icons";
import PetRoom from "./PetRoom";

interface Pet {
  tokenId: number;
  name: string;
  happiness: number;
  parent1: string;
  parent2: string;
  lastFed: number;
  lastLoved: number;
}

interface PetInteractionScreenProps {
  pet: Pet;
  onBack: () => void;
  onAction: () => void;
}

export default function PetInteractionScreen({ pet, onBack, onAction }: PetInteractionScreenProps) {
  const [canFeed, setCanFeed] = useState(false);
  const [canShowLove, setCanShowLove] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [petState, setPetState] = useState("Idle");
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [actionHistory, setActionHistory] = useState<Array<{id: number, action: string, text: string, time: string}>>([]);

  useEffect(() => {
    checkCooldowns();
  }, [pet]);

  const checkCooldowns = async () => {
    try {
      // Use read-only contract for checking cooldowns (no transaction needed)
      const gameContract = await getCoParentGameContract(true);
      const feed = await gameContract.canFeed(pet.tokenId);
      const love = await gameContract.canShowLove(pet.tokenId);
      setCanFeed(feed);
      setCanShowLove(love);
    } catch (err) {
      console.error("Error checking cooldowns:", err);
    }
  };

  const handleFeed = async () => {
    setLoading(true);
    setError("");
    setPetState("Eating");
    setLastAction("feed");
    
    // Add to action history
    const newAction = {
      id: Date.now(),
      action: "feed",
      text: `Fed ${pet.name} delicious food! 🍽️`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setActionHistory(prev => [newAction, ...prev.slice(0, 4)]);
    
    try {
      const gameContract = await getCoParentGameContract();
      const tx = await gameContract.feedPet(pet.tokenId);
      await tx.wait();
      
      onAction(); // Refresh pet data
      checkCooldowns(); // Re-check cooldowns immediately
      
      // Reset state after animation
      setTimeout(() => {
        setPetState("Idle");
        setLastAction(null);
      }, 3000);
      
    } catch (err: any) {
      console.error("Feed error:", err);
      setError(err.reason || err.message || "Failed to feed pet.");
      setPetState("Idle");
      setLastAction(null);
    } finally {
      setLoading(false);
    }
  };

  const handleShowLove = async () => {
    setLoading(true);
    setError("");
    setPetState("Excited");
    setLastAction("love");
    
    // Add to action history
    const newAction = {
      id: Date.now(),
      action: "love",
      text: `Showed ${pet.name} lots of love and affection! 💕`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setActionHistory(prev => [newAction, ...prev.slice(0, 4)]);
    
    try {
      const gameContract = await getCoParentGameContract();
      const tx = await gameContract.showLove(pet.tokenId);
      await tx.wait();
      
      onAction(); // Refresh pet data
      checkCooldowns(); // Re-check cooldowns immediately
      
      // Reset state after animation
      setTimeout(() => {
        setPetState("Idle");
        setLastAction(null);
      }, 3000);
      
    } catch (err: any) {
      console.error("Show love error:", err);
      setError(err.reason || err.message || "Failed to show love.");
      setPetState("Idle");
      setLastAction(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pixel-grid">
      <div className="container mx-auto px-4 py-6">
        {/* Gaming Navigation Header */}
        <div className="retro-panel p-4 mb-8">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="retro-button btn-muted px-6 py-3 font-semibold flex items-center gap-2"
            >
              <span>←</span>
              BACK TO DASHBOARD
            </button>
            
            <div className="text-center">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-polkadot-pink border-2 border-polkadot-white animate-pulse"></div>
                <h1 className="font-retro text-2xl text-foreground">
                  {pet.name.toUpperCase()}&apos;S WORLD
                </h1>
                <div className="w-6 h-6 bg-polkadot-cyan border-2 border-polkadot-white animate-pulse"></div>
              </div>
              <div className="retro-badge mt-2">TOKEN ID: {pet.tokenId}</div>
            </div>
            
            <div className="w-24"></div> {/* Spacer for centering */}
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Pet Room (2/3 width) */}
          <div className="lg:col-span-2">
                <PetRoom 
                  petName={pet.name}
                  happiness={pet.happiness}
                  petState={petState as "Idle" | "Eating" | "Excited" | "Box"}
                />
          </div>

          {/* Right Column: Actions & Info (1/3 width) */}
          <div className="space-y-6">
            
            {/* Gaming Actions Panel */}
            <div className="retro-panel p-6">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-5 h-5 bg-polkadot-lime border-2 border-polkadot-black"></div>
                <h3 className="font-retro text-lg text-foreground">PET CARE</h3>
              </div>
              
              <div className="space-y-4">
                <button
                  onClick={handleFeed}
                  disabled={!canFeed || loading}
                  className="retro-button btn-success w-full py-4 px-6 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  <div className="w-4 h-4 bg-polkadot-black"></div>
                  <span>{loading && lastAction === "feed" ? "FEEDING..." : "FEED PET"}</span>
                  {!canFeed && <div className="w-3 h-3 bg-polkadot-pink animate-pulse"></div>}
                </button>
                
                <button
                  onClick={handleShowLove}
                  disabled={!canShowLove || loading}
                  className="retro-button btn-primary w-full py-4 px-6 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  <div className="w-4 h-4 bg-polkadot-white"></div>
                  <span>{loading && lastAction === "love" ? "LOVING..." : "SHOW LOVE"}</span>
                  {!canShowLove && <div className="w-3 h-3 bg-polkadot-pink animate-pulse"></div>}
                </button>
              </div>
              
              {/* Gaming Cooldown Info */}
              {(!canFeed || !canShowLove) && (
                <div className="mt-6 p-4 bg-storm-400 border-2 border-polkadot-black">
                  <h4 className="font-retro text-sm text-polkadot-black mb-3 flex items-center gap-2">
                    <div className="w-3 h-3 bg-polkadot-pink animate-pulse"></div>
                    ACTION COOLDOWNS
                  </h4>
                  <div className="space-y-2 text-sm font-game">
                    {!canFeed && (
                      <div className="flex items-center justify-between">
                        <span className="text-polkadot-black">FEED:</span>
                        <span className="text-polkadot-black font-bold">60 SECONDS</span>
                      </div>
                    )}
                    {!canShowLove && (
                      <div className="flex items-center justify-between">
                        <span className="text-polkadot-black">LOVE:</span>
                        <span className="text-polkadot-black font-bold">30 SECONDS</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Gaming Recent Actions */}
            <div className="retro-panel p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-4 h-4 bg-polkadot-violet border-2 border-polkadot-white animate-pulse"></div>
                <h3 className="font-retro text-lg text-foreground">RECENT ACTIVITY</h3>
              </div>
              
              <div className="space-y-3">
                {actionHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 mx-auto mb-4 bg-storm-400 border-2 border-polkadot-black flex items-center justify-center">
                      <span className="font-retro text-xs">LOG</span>
                    </div>
                    <p className="text-muted font-game text-sm">
                      NO RECENT ACTIONS YET. START CARING FOR {pet.name.toUpperCase()}!
                    </p>
                  </div>
                ) : (
                  actionHistory.map((action) => (
                    <div key={action.id} className="flex items-start gap-3 p-3 bg-storm-700 border-l-4 border-polkadot-lime">
                      <div className="flex-shrink-0 mt-1">
                        {action.action === "feed" ? (
                          <div className="w-4 h-4 bg-polkadot-cyan border border-polkadot-white"></div>
                        ) : (
                          <div className="w-4 h-4 bg-polkadot-pink border border-polkadot-white"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-game text-sm text-foreground">{action.text.toUpperCase().replace(/🍽️|💕/g, '')}</p>
                        <p className="font-game text-xs text-muted mt-1">{action.time}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Gaming Co-Parents Info */}
            <div className="retro-panel p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-4 h-4 bg-polkadot-lime border-2 border-polkadot-black"></div>
                <h3 className="font-retro text-lg text-foreground">CO-PARENTS</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-storm-700 border-2 border-polkadot-cyan">
                  <div>
                    <div className="retro-badge text-xs mb-1">PARENT 1</div>
                    <code className="font-game text-xs text-foreground">
                      {pet.parent1.slice(0, 8)}...{pet.parent1.slice(-6)}
                    </code>
                  </div>
                  <div className="w-4 h-4 bg-polkadot-lime border border-polkadot-white"></div>
                </div>
                
                {pet.parent2 !== "0x0000000000000000000000000000000000000000" ? (
                  <div className="flex items-center justify-between p-3 bg-storm-700 border-2 border-polkadot-cyan">
                    <div>
                      <div className="retro-badge text-xs mb-1">PARENT 2</div>
                      <code className="font-game text-xs text-foreground">
                        {pet.parent2.slice(0, 8)}...{pet.parent2.slice(-6)}
                      </code>
                    </div>
                    <div className="w-4 h-4 bg-polkadot-lime border border-polkadot-white"></div>
                  </div>
                ) : (
                  <div className="p-3 bg-storm-400 text-center border-2 border-polkadot-black">
                    <p className="font-game text-sm text-polkadot-black">
                      NO SECOND CO-PARENT YET. ADD ONE TO SHARE THE CARING!
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Gaming Error Display */}
            {error && (
              <div className="retro-panel p-4 bg-polkadot-pink border-4 border-polkadot-white">
                <div className="flex items-center gap-2 text-white">
                  <div className="w-4 h-4 bg-white"></div>
                  <span className="font-game font-medium">ERROR: {error.toUpperCase()}</span>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
}