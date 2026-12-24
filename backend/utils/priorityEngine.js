/**
 * WasteWise Priority Engine
 * Converts ultrasonic sensor readings to fill percentages, classifies bin status
 * (Normal, Attention, Critical), and computes an explainable collection priority score.
 */

export const DEFAULT_THRESHOLDS = {
  attention: 60,
  critical: 80
};

/**
 * Convert ultrasonic distance (cm) to estimated fill percentage (0-100).
 * @param {number} distanceCm - Distance from ultrasonic sensor to waste surface
 * @param {number} binHeightCm - Total internal height of the bin in cm (default 100)
 * @returns {number} Estimated fill percentage (0-100)
 */
export function distanceToFillPercentage(distanceCm, binHeightCm = 100) {
  if (typeof distanceCm !== 'number' || Number.isNaN(distanceCm)) {
    return 0;
  }
  const height = binHeightCm > 0 ? binHeightCm : 100;
  const clamped = Math.max(0, Math.min(height, distanceCm));
  return Math.round(((height - clamped) / height) * 100);
}

/**
 * Classify bin alert status using configurable thresholds.
 * @param {number} fillLevel - Current fill percentage (0-100)
 * @param {{ attention?: number, critical?: number }} thresholds
 * @returns {'Normal' | 'Attention' | 'Critical'}
 */
export function getAlertStatus(fillLevel, thresholds = DEFAULT_THRESHOLDS) {
  const attention = thresholds?.attention ?? DEFAULT_THRESHOLDS.attention;
  const critical = thresholds?.critical ?? DEFAULT_THRESHOLDS.critical;

  if (fillLevel >= critical) return 'Critical';
  if (fillLevel >= attention) return 'Attention';
  return 'Normal';
}

/**
 * Calculate an explainable collection priority score (0-100) for a bin.
 * Combines fill level, urgency/alert status, and time since last collection.
 * @param {object} bin - SmartBin document or plain object
 * @param {{ attention?: number, critical?: number }} thresholds
 * @returns {{
 *   score: number,
 *   alertStatus: 'Normal' | 'Attention' | 'Critical',
 *   hoursSinceLastService: number,
 *   factors: Array<{ label: string, points: number, detail: string }>,
 *   recommendedAction: string
 * }}
 */
export function calculatePriorityScore(bin, thresholds = DEFAULT_THRESHOLDS) {
  const fillLevel = Math.max(0, Math.min(100, Number(bin?.currentLevel ?? 0)));
  const alertStatus = getAlertStatus(fillLevel, thresholds);

  // 1. Fill level factor (0 - 60 points)
  const fillPoints = Math.round(fillLevel * 0.6);

  // 2. Urgency / status factor (0 - 25 points)
  const urgencyPoints =
    alertStatus === 'Critical' ? 25 : alertStatus === 'Attention' ? 12 : 0;

  // 3. Time since last collection factor (0 - 15 points)
  const referenceDate = bin?.lastEmptied || bin?.createdAt || new Date();
  const msElapsed = Math.max(0, Date.now() - new Date(referenceDate).getTime());
  const hoursSinceLastService = Math.round(msElapsed / (1000 * 60 * 60));
  const timePoints = Math.min(15, Math.round(hoursSinceLastService * 0.3));

  const score = Math.min(100, fillPoints + urgencyPoints + timePoints);

  const factors = [
    {
      label: 'Fill Level',
      points: fillPoints,
      detail: `${fillLevel}% full`
    },
    {
      label: 'Urgency',
      points: urgencyPoints,
      detail: `${alertStatus} threshold`
    },
    {
      label: 'Time Since Service',
      points: timePoints,
      detail: `${hoursSinceLastService}h since last collection`
    }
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
    recommendedAction
  };
}
