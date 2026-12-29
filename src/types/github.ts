export type Nullable<T> = T | null;

export interface GithubProfile {
  login: string;
  name: Nullable<string>;
  avatarUrl: Nullable<string>;
  bio: Nullable<string>;
  publicRepos: Nullable<number>;
  followers: Nullable<number>;
  following: Nullable<number>;
  profileUrl: string;
  createdAt: Nullable<string>;
}

export interface LatestCommit {
  sha: string;
  message: string;
  date: Nullable<string>;
  author: Nullable<string>;
  url: string;
}

export interface ReadmeOverview {
  overview: Nullable<string>;
  features: Nullable<string>;
  installation: Nullable<string>;
  technologies: Nullable<string>;
}

export interface RepositoryData {
  name: string;
  fullName: string;
  description: Nullable<string>;
  language: Nullable<string>;
  stars: Nullable<number>;
  forks: Nullable<number>;
  watchers: Nullable<number>;
  openIssues: Nullable<number>;
  createdAt: Nullable<string>;
  updatedAt: Nullable<string>;
  pushedAt: Nullable<string>;
  topics: string[];
  license: Nullable<string>;
  defaultBranch: Nullable<string>;
  url: string;
  cloneUrl: string;
  latestCommit: Nullable<LatestCommit>;
  readme: ReadmeOverview;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface ContributionData {
  source: 'graphql' | 'public-html';
  total: number;
  days: ContributionDay[];
}

export type SyncStatus = 'live' | 'partial' | 'cached' | 'offline';

export interface SnapshotMeta {
  status: SyncStatus;
  lastSynchronized: Nullable<string>;
  cacheAgeSeconds: Nullable<number>;
  stale: boolean;
  contributionSource: Nullable<string>;
  authenticated: boolean;
  errors: string[];
}

export interface GithubSnapshot {
  fetchedAt: Nullable<string>;
  status: SyncStatus;
  errors: string[];
  profile: Nullable<GithubProfile>;
  repos: Record<string, Nullable<RepositoryData>>;
  contributions: Nullable<ContributionData>;
  meta: SnapshotMeta;
}
