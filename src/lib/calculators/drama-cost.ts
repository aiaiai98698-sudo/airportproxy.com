export interface DramaCostInput {
  episodeCount: number;
  shotsPerEpisode: number;
  retryFactor: number;
  costPerGenerationCny: number;
  subscriptionMonthlyCny: number;
  audioAndAssetsCny: number;
  manualHours: number;
  hourlyRateCny: number;
}

export interface DramaCostResult {
  valid: boolean;
  errorMessage: string | null;
  totalShots: number;
  totalGenerations: number;
  generationCostCny: number;
  directToolsCostCny: number;
  laborCostCny: number;
  totalEstimatedCny: number;
  costPerEpisodeCny: number;
  disclaimer: string;
}

export function calculateDramaCost(input: DramaCostInput): DramaCostResult {
  const fields = [
    input.episodeCount,
    input.shotsPerEpisode,
    input.retryFactor,
    input.costPerGenerationCny,
    input.subscriptionMonthlyCny,
    input.audioAndAssetsCny,
    input.manualHours,
    input.hourlyRateCny,
  ];
  if (fields.some((v) => typeof v !== 'number' || Number.isNaN(v) || v < 0)) {
    return {
      valid: false,
      errorMessage: '所有输入项须为非负有效数值。',
      totalShots: 0,
      totalGenerations: 0,
      generationCostCny: 0,
      directToolsCostCny: 0,
      laborCostCny: 0,
      totalEstimatedCny: 0,
      costPerEpisodeCny: 0,
      disclaimer: '',
    };
  }
  if (input.episodeCount <= 0 || input.retryFactor < 1) {
    return {
      valid: false,
      errorMessage: '集数须大于 0，抽卡重试倍率须不低于 1。',
      totalShots: 0,
      totalGenerations: 0,
      generationCostCny: 0,
      directToolsCostCny: 0,
      laborCostCny: 0,
      totalEstimatedCny: 0,
      costPerEpisodeCny: 0,
      disclaimer: '',
    };
  }

  const totalShots = Math.round(input.episodeCount * input.shotsPerEpisode);
  const totalGenerations = Math.round(totalShots * input.retryFactor);
  const generationCostCny = Math.round(totalGenerations * input.costPerGenerationCny * 100) / 100;
  const directToolsCostCny = Math.round((generationCostCny + input.subscriptionMonthlyCny + input.audioAndAssetsCny) * 100) / 100;
  const laborCostCny = Math.round(input.manualHours * input.hourlyRateCny * 100) / 100;
  const totalEstimatedCny = Math.round((directToolsCostCny + laborCostCny) * 100) / 100;
  const costPerEpisodeCny = Math.round((totalEstimatedCny / input.episodeCount) * 100) / 100;

  return {
    valid: true,
    errorMessage: null,
    totalShots,
    totalGenerations,
    generationCostCny,
    directToolsCostCny,
    laborCostCny,
    totalEstimatedCny,
    costPerEpisodeCny,
    disclaimer: '以上完全基于您输入的假设参数估算，不代表任何 AI 平台的真实官方报价、汇率或实际成片抽卡成功率。',
  };
}
