export const ACTIVITY_OPTIONS = [
  {
    value: 1.2,
    title: "Sedentary",
    description: "Desk work, little to no exercise",
  },
  {
    value: 1.375,
    title: "Lightly Active",
    description: "Light exercise or rides 1-3days/wk",
  },
  {
    value: 1.55,
    title: "Moderately Active",
    description: "Moderate training 3-5 days/wk",
  },
  {
    value: 1.725,
    title: "Very Active",
    description: "Hard exercise or shits 6-7 days/wk",
  },
];

export const GOAL_OPTIONS = [
  { value: "deficit", label: "Dificult" },
  { value: "maintenance", label: "Maintenance" },
  { value: "surplus", label: "Surplus" },
];

// : number means must return a number
export function formatDecimalWeightInput(text: string): number {
  const digitsOnly = text.replace(/\D/g, "");
  return digitsOnly ? parseInt(digitsOnly, 10) / 100 : 0;
}

// : string means must returns a string
export function formatDecimalWeightDisplay(weight: number): string {
  return weight.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
