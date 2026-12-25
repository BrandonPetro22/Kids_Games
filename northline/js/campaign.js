export const SAVE_KEY = "northline-campaign-v1";

export const CAMPAIGN = [
  {
    id: "low-tide",
    number: "01",
    title: "Low Tide",
    place: "Cape Relight",
    time: "02:14",
    weather: "Night, light rain",
    theme: "night",
    story:
      "The Compact cut the Cape Relight dishes and left a watch team on the sand. Get ashore, disable the two radar feeds, and get back to the boat before the tide turns.",
    debrief:
      "Both dishes are dark. The Compact can no longer see the channel. Command wants you inland before they notice the gap.",
    conditions: "Night insertion · 6 hostiles · return to extract",
    objectives: [
      { id: "radar-a", type: "use", label: "Disable the north radar dish", x: -16, z: 4 },
      { id: "radar-b", type: "use", label: "Disable the south radar dish", x: 15, z: -10 },
      { id: "extract", type: "reach", label: "Return to the boat", x: 0, z: 46, radius: 3.2 },
    ],
  },
  {
    id: "yard-lights",
    number: "02",
    title: "Yard Lights",
    place: "Relight Freight Yard",
    time: "18:40",
    weather: "Dusk, dry wind",
    theme: "dusk",
    story:
      "A scout drone went down in the freight yard with the Compact's route map. Recover the recorder, then hold the landing lights until the pickup bird can set down.",
    debrief:
      "The recorder is intact. The map shows the Compact pulling power into the old bunker under the hill. That is the next stop.",
    conditions: "Dusk yard · 8 hostiles · hold the landing zone",
    objectives: [
      { id: "recorder", type: "use", label: "Recover the drone recorder", x: 10, z: -12 },
      { id: "lz", type: "hold", label: "Hold the landing zone", x: -14, z: 16, radius: 4.5, seconds: 10 },
    ],
  },
  {
    id: "cold-uplink",
    number: "03",
    title: "Cold Uplink",
    place: "Hill Bunker",
    time: "21:05",
    weather: "Clear, cold",
    theme: "bunker",
    story:
      "The Compact is pushing the stolen relay through three uplink consoles in the hill bunker. Shut them down in any order, then climb to the roof hatch and call the restore.",
    debrief:
      "The uplink is cold. Northline is back on the air, and the channel lights come up one by one along the coast.",
    conditions: "Bunker interior · 7 hostiles · three consoles",
    objectives: [
      { id: "console-a", type: "use", label: "Shut down uplink console A", x: -8, z: -2 },
      { id: "console-b", type: "use", label: "Shut down uplink console B", x: 9, z: -8 },
      { id: "console-c", type: "use", label: "Shut down uplink console C", x: 0, z: -18 },
      { id: "roof", type: "reach", label: "Reach the roof hatch", x: 0, z: 16, radius: 2.8 },
    ],
  },
];

export const ENDING =
  "Northline is restored. The boats in the channel can see again, and your team is off the hill. The campaign is complete. Replay any mission from the campaign list.";

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { unlocked: 0, completed: [] };
    const data = JSON.parse(raw);
    return {
      unlocked: Math.max(0, Math.min(CAMPAIGN.length - 1, data.unlocked | 0)),
      completed: Array.isArray(data.completed) ? data.completed : [],
    };
  } catch {
    return { unlocked: 0, completed: [] };
  }
}

export function saveProgress(progress) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
}

export function markComplete(progress, index) {
  const completed = new Set(progress.completed);
  completed.add(CAMPAIGN[index].id);
  const unlocked = Math.min(CAMPAIGN.length - 1, Math.max(progress.unlocked, index + 1));
  const next = { unlocked, completed: [...completed] };
  saveProgress(next);
  return next;
}
