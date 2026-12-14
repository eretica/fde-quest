import { NemawashiScreen } from './NemawashiScreen';

/** Phase 3: 決裁バトル。重厚な役員会議室で決裁者（ボス）と戦う。結果は ExecutiveResultScreen（Phase 4）へ */
export function ExecutiveBossScreen() {
  return <NemawashiScreen mode="boss" />;
}

export default ExecutiveBossScreen;
