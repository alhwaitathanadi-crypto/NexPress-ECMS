export enum AdPlacementType {
  HEADER = 'HEADER',
  SIDEBAR = 'SIDEBAR',
  IN_ARTICLE = 'IN_ARTICLE',
  FOOTER = 'FOOTER',
  BETWEEN_RELATED = 'BETWEEN_RELATED',
  STICKY_MOBILE = 'STICKY_MOBILE',
}

export enum AdPricingModel {
  CPM = 'CPM', // Cost Per Mille (1000 impressions)
  CPC = 'CPC', // Cost Per Click
  FLAT = 'FLAT', // Fixed price for duration
}

export enum AdStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  SCHEDULED = 'SCHEDULED',
  ENDED = 'ENDED',
  ARCHIVED = 'ARCHIVED',
}

export enum AdCreativeType {
  IMAGE = 'IMAGE',
  HTML = 'HTML',
  NETWORK = 'NETWORK',
}
