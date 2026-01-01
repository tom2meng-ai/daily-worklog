import type { AppSettings, Project } from '../types';

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'proj_xhs',
    name: '小红书虚拟产品',
    channels: [
      { id: 'xhs', name: 'XHS' },
      { id: 'biz', name: 'Business' },
    ],
    metricsSchema: {
      xhs: [
        { key: 'impressions', label: 'Impressions', type: 'number', aggregate: 'sum' },
        { key: 'likes', label: 'Likes', type: 'number', aggregate: 'sum' },
        { key: 'saves', label: 'Saves', type: 'number', aggregate: 'sum' },
        { key: 'comments', label: 'Comments', type: 'number', aggregate: 'sum' },
        { key: 'follows', label: 'Follows', type: 'number', aggregate: 'sum' },
        { key: 'dms', label: 'DMs', type: 'number', aggregate: 'sum' },
      ],
      biz: [
        { key: 'orders', label: 'Orders', type: 'number', aggregate: 'sum' },
        { key: 'revenue', label: 'Revenue', type: 'number', aggregate: 'sum' },
        { key: 'aov', label: 'AOV', type: 'number', aggregate: 'avg' },
      ],
    },
    deliverableTypes: [
      { id: 'note', label: 'Note' },
      { id: 'product', label: 'Product' },
    ],
    dailyGoals: {
      deliverableMin: 1,
      experimentMin: 1,
      deepMin: 60,
    },
  },
  {
    id: 'proj_web',
    name: 'AI 上线网站',
    channels: [
      { id: 'web', name: 'Web' },
      { id: 'seo', name: 'SEO' },
      { id: 'biz', name: 'Business' },
    ],
    metricsSchema: {
      web: [
        { key: 'deploys', label: 'Deploys', type: 'number', aggregate: 'sum' },
        { key: 'pv', label: 'PV', type: 'number', aggregate: 'sum' },
        { key: 'uv', label: 'UV', type: 'number', aggregate: 'sum' },
        { key: 'signup', label: 'Signup', type: 'number', aggregate: 'sum' },
        { key: 'activation', label: 'Activation', type: 'number', aggregate: 'sum' },
      ],
      seo: [
        { key: 'impressions', label: 'Impressions', type: 'number', aggregate: 'sum' },
        { key: 'clicks', label: 'Clicks', type: 'number', aggregate: 'sum' },
        { key: 'ctr', label: 'CTR', type: 'number', aggregate: 'avg' },
        { key: 'position', label: 'Position', type: 'number', aggregate: 'avg' },
      ],
      biz: [{ key: 'revenue', label: 'Revenue', type: 'number', aggregate: 'sum' }],
    },
    deliverableTypes: [
      { id: 'site', label: 'Site' },
      { id: 'feature', label: 'Feature' },
    ],
    dailyGoals: {
      deliverableMin: 1,
      experimentMin: 1,
      deepMin: 60,
    },
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'app',
  defaultMode: 'simple',
  forceKeyDeliverable: false,
  achievementsEnabled: true,
  currentProjectId: DEFAULT_PROJECTS[0].id,
};
