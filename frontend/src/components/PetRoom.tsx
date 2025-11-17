"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

interface PetRoomProps {
  petName: string;
  happiness: number;
  petState: "Idle" | "Eating" | "Excited" | "Box";
}

export default function PetRoom({ petName, happiness, petState }: PetRoomProps) {
  const [currentRoom, setCurrentRoom] = useState(1);
  const [showToys, setShowToys] = useState(false);

  // Change room background based on happiness level
  useEffect(() => {
    const roomNumber = Math.floor((happiness / 100) * 15) + 1;
    setCurrentRoom(Math.min(15, Math.max(1, roomNumber)));
  }, [happiness]);

  const getPetSprite = () => {
    // Use premium cat sprites based on state and happiness
    switch (petState) {
      case "Eating":
        return "/CatPackPaid/Sprites/Classical/Individual/Eating.png";
      case "Excited":
        if (happiness >= 80) return "/CatPackPaid/Sprites/Classical/Individual/Dance.png";
        return "/CatPackPaid/Sprites/Classical/Individual/Excited.png";
      case "Box":
        const boxNumber = Math.floor(Math.random() * 3) + 1;
        return `/CatPackPaid/Sprites/Classical/Individual/Box${boxNumber}.png`;
      default:
        // Dynamic idle states based on happiness
        if (happiness >= 80) return "/CatPackPaid/Sprites/Classical/Individual/Idle.png";
        if (happiness >= 60) return "/CatPackPaid/Sprites/Classical/Individual/Idle2.png";
        if (happiness >= 40) return "/CatPackPaid/Sprites/Classical/Individual/Waiting.png";
        if (happiness >= 20) return "/CatPackPaid/Sprites/Classical/Individual/Sad.png";
        return "/CatPackPaid/Sprites/Classical/Individual/Cry.png";
    }
  };

  const getPetStateMessage = () => {
    switch (petState) {
      case "Idle":
        if (happiness >= 80) return "FEELING AMAZING";
        if (happiness >= 60) return "QUITE CONTENT";
        if (happiness >= 40) return "WAITING FOR CARE";
        if (happiness >= 20) return "FEELING SAD";
        return "NEEDS LOVE";
      case "Eating":
        return "NOM NOM NOM";
      case "Excited":
        return happiness >= 80 ? "DANCING WITH JOY" : "SO HAPPY";
      case "Box":
        return "COZY IN THE BOX";
      default:
        return "STANDBY";
    }
  };

  const getRandomToy = () => {
    const toys = [
      "/CatPackPaid/CatItems/CatToys/BlueBall.gif",
      "/CatPackPaid/CatItems/CatToys/OrangeBall.gif", 
      "/CatPackPaid/CatItems/CatToys/PinkBall.gif",
      "/CatPackPaid/CatItems/CatToys/Mouse.gif",
      "/CatPackPaid/CatItems/CatToys/CatToy.gif"
    ];
    return toys[Math.floor(Math.random() * toys.length)];
  };

  const getRoomBackground = () => {
    return `/CatRoomPaid/Rooms/Room${currentRoom}.png`;
  };

  return (
    <div className="retro-panel p-4 min-h-96 relative overflow-hidden group">
      {/* Premium Room Background */}
      <div className="absolute inset-0">
        <Image
          src={getRoomBackground()}
          alt="Pet Room"
          fill
          className="object-cover opacity-90"
          style={{ imageRendering: 'pixelated' }}
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-polkadot-black/20"></div>
      </div>

      {/* Interactive Room Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Dynamic Toys Based on Happiness */}
        {happiness >= 60 && (
          <div className="absolute bottom-16 left-8">
            <Image
              src={getRandomToy()}
              alt="Cat Toy"
              width={32}
              height={32}
              className="animate-retro-float"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
        )}
        
        {/* Cat Bed for High Happiness */}
        {happiness >= 40 && (
          <div className="absolute bottom-8 right-8">
            <Image
              src="/CatPackPaid/CatItems/Beds/CatBedPink.png"
              alt="Cat Bed"
              width={48}
              height={48}
              className="opacity-80"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
        )}

        {/* Food Bowl */}
        {petState === "Eating" && (
          <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2">
            <Image
              src="/CatPackPaid/CatItems/CatToys/CatBowls.png"
              alt="Food Bowl"
              width={40}
              height={40}
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
        )}

        {/* Additional Room Decorations for Very Happy Pets */}
        {happiness >= 80 && (
          <>
            <div className="absolute top-8 left-8">
              <Image
                src="/CatPackPaid/CatItems/Decorations/CatRoomDecorations.png"
                alt="Decorations"
                width={24}
                height={24}
                className="opacity-70"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <div className="absolute top-8 right-8">
              <Image
                src="/CatPackPaid/CatItems/CatToys/fish.png"
                alt="Fish Toy"
                width={20}
                height={20}
                className="animate-pulse"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
          </>
        )}
      </div>
      
      {/* Main Pet Display */}
      <div className="flex flex-col items-center justify-center h-full relative z-10">
        {/* Premium Cat Sprite */}
        <div className="relative mb-4">
          <div className="relative">
            <Image
              src={getPetSprite()}
              alt={petName.toUpperCase()}
              width={120}
              height={120}
              className={`transition-all duration-500 ${
                petState === "Excited" ? "animate-bounce" : 
                petState === "Eating" ? "animate-pulse" : 
                "animate-retro-float"
              }`}
              style={{ 
                imageRendering: 'pixelated',
                filter: happiness < 20 ? 'grayscale(0.3)' : 'none'
              }}
              priority
            />
          </div>
          
          {/* Dynamic Status Indicators */}
          <div className="absolute -top-2 -right-2 flex gap-1">
            {happiness >= 80 && (
              <div className="w-4 h-4 bg-polkadot-lime border border-polkadot-black animate-pulse"></div>
            )}
            {happiness >= 60 && (
              <div className="w-4 h-4 bg-polkadot-cyan border border-polkadot-black animate-pulse"></div>
            )}
          </div>
        </div>
        
        {/* Gaming Status Display */}
        <div className="text-center mb-4 bg-polkadot-black/70 backdrop-blur-sm px-4 py-2 rounded border-2 border-polkadot-white">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-2 h-2 bg-polkadot-lime animate-pulse"></div>
            <p className="font-retro text-xs text-white font-bold">
              {petName.toUpperCase()}
            </p>
            <div className="w-2 h-2 bg-polkadot-cyan animate-pulse"></div>
          </div>
          <div className="retro-badge text-xs">
            {getPetStateMessage()}
          </div>
        </div>

        {/* Compact Happiness Meter */}
        <div className="w-full max-w-xs bg-polkadot-black/70 backdrop-blur-sm p-3 rounded border-2 border-polkadot-white">
          <div className="flex justify-between items-center mb-2">
            <span className="font-retro text-xs font-bold text-white">HAPPINESS</span>
            <span className="font-retro text-sm font-bold text-primary">{happiness}%</span>
          </div>
          
          <div className="retro-progress relative">
            <div 
              className="retro-progress-fill transition-all duration-1000"
              style={{ width: `${happiness}%` }}
            ></div>
          </div>
        </div>

        {/* Room Info */}
        <div className="absolute top-2 left-2 bg-polkadot-black/70 backdrop-blur-sm px-2 py-1 rounded border border-polkadot-white">
          <span className="font-game text-xs text-white">ROOM {currentRoom}</span>
        </div>

        {/* Interactive Elements Hint */}
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="bg-polkadot-lime px-2 py-1 rounded border border-polkadot-black">
            <span className="font-game text-xs text-polkadot-black font-bold">INTERACTIVE ROOM</span>
          </div>
        </div>
      </div>
    </div>
  );
}