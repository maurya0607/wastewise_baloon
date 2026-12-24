export type AlertStatus = 'Normal' | 'Attention' | 'Critical';

export interface PriorityFactor {
  label: string;
  points: number;
  detail: string;
}

export interface PriorityResult {
  score: number;
  alertStatus: AlertStatus;
  hoursSinceLastService: number;
  factors: PriorityFactor[];
  recommendedAction: string;
}

export const DEFAULT_THRESHOLDS = {
  attention: 60,
  critical: 80,
};

export function distanceToFillPercentage(distanceCm: number, binHeightCm = 100): number {
  if (Number.isNaN(distanceCm)) return 0;
  const height = binHeightCm > 0 ? binHeightCm : 100;
  const clamped = Math.max(0, Math.min(height, distanceCm));
  return Math.round(((height - clamped) / height) * 100);
}

export function getAlertStatus(
  fillLevel: number,
  thresholds = DEFAULT_THRESHOLDS
): AlertStatus {
  if (fillLevel >= thresholds.critical) return 'Critical';
  if (fillLevel >= thresholds.attention) return 'Attention';
  return 'Normal';
}

export function calculatePriorityScore(
  bin: { currentLevel?: number; lastEmptied?: string | Date | null; createdAt?: string | Date },
  thresholds = DEFAULT_THRESHOLDS
): PriorityResult {
  const fillLevel = Math.max(0, Math.min(100, Number(bin?.currentLevel ?? 0)));
  const alertStatus = getAlertStatus(fillLevel, thresholds);

  const fillPoints = Math.round(fillLevel * 0.6);
  const urgencyPoints =
    alertStatus === 'Critical' ? 25 : alertStatus === 'Attention' ? 12 : 0;

  const referenceDate = bin?.lastEmptied || bin?.createdAt || new Date().toISOString();
  const msElapsed = Math.max(0, Date.now() - new Date(referenceDate).getTime());
  const hoursSinceLastService = Math.round(msElapsed / (1000 * 60 * 60));
  const timePoints = Math.min(15, Math.round(hoursSinceLastService * 0.3));

  const score = Math.min(100, fillPoints + urgencyPoints + timePoints);

  const factors: PriorityFactor[] = [
    { label: 'Fill Level', points: fillPoints, detail: `${fillLevel}% full` },
    { label: 'Urgency', points: urgencyPoints, detail: `${alertStatus} threshold` },
    {
      label: 'Time Since Service',
      points: timePoints,
      detail: `${hoursSinceLastService}h since last collection`,
    },
  ];

  let recommendedAction = 'Routine monitoring — no immediate collection needed.';
  if (alertStatus === 'Critical') {
    recommendedAction = `Dispatch collection immediately — Critical fill (${fillLevel}%) and ${hoursSinceLastService}h since last service.`;
  } else if (alertStatus === 'Attention') {
    recommendedAction = `Schedule collection soon — Attention level (${fillLevel}%) reached.`;
  }

  return {
    score,
    alertStatus,
    hoursSinceLastService,
    factors,
    recommendedAction,
  };
}
