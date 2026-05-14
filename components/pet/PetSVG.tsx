// components/pet/PetSVG.tsx
// Faithful port of the mockup petSVG() function — all 4 pets, 4 stages, 4 wellness states

import type { Stage } from "@prisma/client";
import type { WellnessState } from "@/lib/utils";

interface PetSVGProps {
  width?:       number;
  height?:      number;
  petId?:       number;   // 1=Minty 2=Sakura 3=Ember 4=Bamboo
  stage?:       Stage;
  wellness?:    WellnessState;
  studying?:    boolean;
  celebrating?: boolean;
  className?:   string;
}

// ─── Colors per pet ───────────────────────────────────────────────────────────
const PET_COLORS: Record<number, { sprout: [string, string, string, string] }> = {
  1: { sprout: ["#9FE1CB", "#5DCAA5", "#054030", "#0F6E56"] }, // Minty teal
  2: { sprout: ["#F0B8D4", "#E87DAF", "#5C0A2E", "#A0245A"] }, // Sakura pink
  3: { sprout: ["#F7C98A", "#F0A840", "#5C2E00", "#9C5A00"] }, // Ember amber
  4: { sprout: ["#C5C5C5", "#9A9A9A", "#222222", "#444444"] }, // Bamboo panda
};

function getPetColors(
  petId: number,
  stage: Stage,
  wellness: WellnessState
): [string, string, string, string] {
  let [bc, ic, ec, nc] = PET_COLORS[petId]?.sprout ?? PET_COLORS[1].sprout;

  // Stage tinting for Minty (petId=1) — other pets can be extended
  if (petId === 1) {
    if (stage === "BLOOM")    { bc = "#B5E8D5"; ic = "#6DCFB0"; ec = "#053528"; nc = "#0A5C46"; }
    if (stage === "RADIANT")  { bc = "#7FD9BC"; ic = "#3DC49A"; ec = "#042E22"; nc = "#086644"; }
    if (stage === "LUMINARY") { bc = "#5FCBAA"; ic = "#1DB888"; ec = "#031F17"; nc = "#056444"; }
  }

  // Wellness overrides
  if (wellness === "critical") { bc = "#C5C5C5"; ic = "#A0A0A0"; ec = "#444"; nc = "#666"; }
  else if (wellness === "sad") { bc = "#B5D9CC"; ic = "#8EC2B0"; ec = "#1a3a2a"; nc = "#2a5a48"; }

  return [bc, ic, ec, nc];
}

export default function PetSVG({
  width      = 110,
  height     = 118,
  petId      = 1,
  stage      = "SPROUT",
  wellness   = "happy",
  studying   = false,
  celebrating = false,
  className,
}: PetSVGProps) {
  const [bc, ic, ec, nc] = getPetColors(petId, stage, wellness);

  const drooped = wellness === "neutral" || wellness === "sad" || wellness === "critical";
  const earCY   = drooped ? 38 : 30;
  const earRotL = drooped ? -30 : -15;
  const earRotR = drooped ?  30 :  15;

  // Ear flower (Bloom+)
  const earFlower =
    stage !== "SPROUT" ? (
      <>
        <circle cx="25"  cy="14" r="4" fill={wellness === "critical" ? "#AAA" : "#ED93B1"} />
        <circle cx="115" cy="14" r="4" fill={wellness === "critical" ? "#AAA" : "#ED93B1"} />
      </>
    ) : null;

  // Eyes
  let eyes: React.ReactNode;
  if (studying) {
    eyes = (
      <>
        <rect x="44" y="72" width="16" height="6" rx="3" fill={ec} />
        <rect x="80" y="72" width="16" height="6" rx="3" fill={ec} />
      </>
    );
  } else if (wellness === "critical") {
    eyes = (
      <>
        <circle cx="52" cy="74" r="9" fill={ec} />
        <circle cx="88" cy="74" r="9" fill={ec} />
        <text x="46" y="79" fontSize="11" fill="white" fontWeight="bold">x</text>
        <text x="82" y="79" fontSize="11" fill="white" fontWeight="bold">x</text>
      </>
    );
  } else if (wellness === "sad") {
    eyes = (
      <>
        <ellipse cx="52" cy="76" rx="9" ry="10" fill={ec} />
        <ellipse cx="88" cy="76" rx="9" ry="10" fill={ec} />
        <circle  cx="55" cy="73" r="3" fill="white" />
        <circle  cx="91" cy="73" r="3" fill="white" />
        <ellipse cx="52" cy="87" rx="3" ry="4" fill="#9FD8FF" opacity=".8" />
        <ellipse cx="88" cy="87" rx="3" ry="4" fill="#9FD8FF" opacity=".8" />
      </>
    );
  } else if (wellness === "neutral") {
    eyes = (
      <>
        <ellipse cx="52" cy="76" rx="9" ry="7"  fill={ec} />
        <ellipse cx="88" cy="76" rx="9" ry="7"  fill={ec} />
        <ellipse cx="52" cy="72" rx="10" ry="5" fill={bc} />
        <ellipse cx="88" cy="72" rx="10" ry="5" fill={bc} />
        <circle  cx="55" cy="74" r="2.5" fill="white" />
        <circle  cx="91" cy="74" r="2.5" fill="white" />
      </>
    );
  } else {
    eyes = (
      <>
        <ellipse cx="52" cy="74" rx="9" ry="11" fill={ec} />
        <ellipse cx="88" cy="74" rx="9" ry="11" fill={ec} />
        <circle  cx="55" cy="71" r="3.5" fill="white" />
        <circle  cx="91" cy="71" r="3.5" fill="white" />
      </>
    );
  }

  // Mouth
  let mouth: React.ReactNode;
  if (celebrating) {
    mouth = <path d="M57 100 Q70 115 83 100" stroke={ec} strokeWidth="3" strokeLinecap="round" fill="none" />;
  } else if (wellness === "sad" || wellness === "critical") {
    mouth = <path d="M58 108 Q70 96 82 108"  stroke={ec} strokeWidth="2.5" strokeLinecap="round" fill="none" />;
  } else if (wellness === "neutral") {
    mouth = <path d="M60 103 Q70 103 80 103" stroke={ec} strokeWidth="2.5" strokeLinecap="round" fill="none" />;
  } else {
    mouth = <path d="M60 98 Q70 108 80 98"   stroke={ec} strokeWidth="2.5" strokeLinecap="round" fill="none" />;
  }

  // Arms
  let arms: React.ReactNode;
  if (celebrating) {
    arms = (
      <>
        <ellipse cx="8"   cy="85"  rx="13" ry="24" fill={bc} transform="rotate(-30 8 85)"   />
        <ellipse cx="132" cy="85"  rx="13" ry="24" fill={bc} transform="rotate(30 132 85)"  />
      </>
    );
  } else if (studying) {
    arms = (
      <>
        <ellipse cx="18"  cy="115" rx="13" ry="22" fill={bc} transform="rotate(30 18 115)"   />
        <ellipse cx="122" cy="115" rx="13" ry="22" fill={bc} transform="rotate(-30 122 115)" />
      </>
    );
  } else if (wellness === "sad" || wellness === "critical") {
    arms = (
      <>
        <ellipse cx="20"  cy="120" rx="13" ry="22" fill={bc} transform="rotate(45 20 120)"   />
        <ellipse cx="120" cy="120" rx="13" ry="22" fill={bc} transform="rotate(-45 120 120)" />
      </>
    );
  } else {
    arms = (
      <>
        <ellipse cx="16"  cy="108" rx="13" ry="24" fill={bc} transform="rotate(20 16 108)"   />
        <ellipse cx="124" cy="108" rx="13" ry="24" fill={bc} transform="rotate(-20 124 108)" />
      </>
    );
  }

  // ZZZ for critical
  const zzz =
    wellness === "critical" ? (
      <>
        <text x="95"  y="30" fontSize="11" fill="#888" opacity=".9" fontWeight="bold">z</text>
        <text x="105" y="20" fontSize="14" fill="#888" opacity=".7" fontWeight="bold">z</text>
        <text x="116" y="10" fontSize="17" fill="#888" opacity=".5" fontWeight="bold">z</text>
      </>
    ) : null;

  const belly = wellness === "critical" ? "#D0D0D0" : "#C5EDDF";
  const cheek  = wellness === "critical" ? "#BDBDBD" : "#F0997B";

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 152"
      fill="none"
      className={className}
    >
      {/* Ears */}
      <ellipse cx="36"  cy={earCY} rx="19" ry="25" fill={bc} transform={`rotate(${earRotL} 36 ${earCY})`}  />
      <ellipse cx="36"  cy={earCY} rx="11" ry="16" fill={ic} transform={`rotate(${earRotL} 36 ${earCY})`}  />
      <ellipse cx="104" cy={earCY} rx="19" ry="25" fill={bc} transform={`rotate(${earRotR} 104 ${earCY})`} />
      <ellipse cx="104" cy={earCY} rx="11" ry="16" fill={ic} transform={`rotate(${earRotR} 104 ${earCY})`} />
      {earFlower}

      {/* Body */}
      <ellipse cx="70" cy="92"  rx="56" ry="52" fill={bc} />
      <ellipse cx="70" cy="100" rx="30" ry="26" fill={belly} />

      {/* Face */}
      {eyes}
      <ellipse cx="70" cy="89" rx="6" ry="4.5" fill={nc} />
      <ellipse cx="42" cy="92" rx="10" ry="6"   fill={cheek} opacity=".5" />
      <ellipse cx="98" cy="92" rx="10" ry="6"   fill={cheek} opacity=".5" />
      {mouth}

      {/* Arms */}
      {arms}

      {/* Feet */}
      <ellipse cx="48" cy="142" rx="18" ry="12" fill={bc} />
      <ellipse cx="92" cy="142" rx="18" ry="12" fill={bc} />

      {zzz}
    </svg>
  );
}
