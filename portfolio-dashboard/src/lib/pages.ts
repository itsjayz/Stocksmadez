/** One topic per page. Reached from the home cards or the menu. */
export type Page =
  | 'home'
  | 'investments'
  | 'holding'
  | 'best'
  | 'loss'
  | 'activity'
  | 'sip'
  | 'nifty'
  | 'chart'
  | 'allocation'
  | 'goals'
  | 'profit'
  | 'metrics'

export const PAGE_TITLE: Record<Page, string> = {
  home: 'Home',
  investments: 'Investments',
  holding: 'Investment',
  best: 'Best investments',
  loss: 'In loss',
  activity: 'All activity',
  sip: 'SIP',
  nifty: 'Nifty 50',
  chart: 'Worth today',
  allocation: 'Where your money sits',
  goals: 'Goals',
  profit: 'Profit and loss',
  metrics: 'Advanced metrics',
}
