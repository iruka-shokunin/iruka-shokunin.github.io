const BULBS = ["bg-yellow", "bg-magenta", "bg-cyan", "bg-white"] as const;

const FLAKES = [
  { left: "4%", top: "6%", delay: "0s", duration: "16s", size: "6px" },
  { left: "12%", top: "22%", delay: "2s", duration: "18s", size: "4px" },
  { left: "19%", top: "48%", delay: "5s", duration: "14s", size: "7px" },
  { left: "27%", top: "11%", delay: "1s", duration: "19s", size: "4px" },
  { left: "34%", top: "63%", delay: "4s", duration: "15s", size: "5px" },
  { left: "41%", top: "31%", delay: "7s", duration: "17s", size: "6px" },
  { left: "49%", top: "78%", delay: "3s", duration: "13s", size: "4px" },
  { left: "56%", top: "14%", delay: "6s", duration: "18s", size: "5px" },
  { left: "63%", top: "41%", delay: "1s", duration: "16s", size: "7px" },
  { left: "71%", top: "70%", delay: "8s", duration: "14s", size: "4px" },
  { left: "78%", top: "9%", delay: "2s", duration: "20s", size: "5px" },
  { left: "86%", top: "54%", delay: "5s", duration: "15s", size: "6px" },
  { left: "93%", top: "27%", delay: "9s", duration: "17s", size: "4px" },
  { left: "8%", top: "84%", delay: "4s", duration: "19s", size: "5px" },
];

export function ChristmasLights() {
  return (
    <div className="xmas-lights" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => (
        <span key={index} className={BULBS[index % BULBS.length]} />
      ))}
    </div>
  );
}

export function ChristmasSnow() {
  return (
    <div className="xmas-snow" aria-hidden="true">
      {FLAKES.map((flake) => (
        <span
          key={flake.left}
          style={{
            left: flake.left,
            top: flake.top,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
          }}
        />
      ))}
    </div>
  );
}
