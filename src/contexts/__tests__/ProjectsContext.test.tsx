import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { RepoSnapshot } from '@/data/github-repos';
import { ProjectsProvider } from '../ProjectsContext';
import { useProjects } from '../projects-context';

const repo = vi.hoisted(() => (overrides: Partial<RepoSnapshot>): RepoSnapshot => ({
  name: 'repo',
  description: null,
  htmlUrl: 'https://github.com/bernardopg/repo',
  homepage: null,
  stars: 0,
  forks: 0,
  openIssues: 0,
  language: null,
  topics: [],
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  pushedAt: '2026-01-01T00:00:00Z',
  license: null,
  archived: false,
  hasReadme: false,
  ...overrides,
}));

vi.mock('@/data/github-repos', () => ({
  githubRepos: [
    repo({ name: 'BeBitter', description: 'Portfolio website', topics: ['React', 'TypeScript', 'featured'], stars: 5 }),
    repo({ name: 'other-project', description: 'Another project', topics: ['JavaScript'], stars: 2 }),
  ],
}));

const TestComponent = () => {
  const { projects, featuredProjects, totalStars, projectsLoading, projectsError } = useProjects();

  return (
    <div>
      <div data-testid="projects-count">{projects.length}</div>
      <div data-testid="featured-count">{featuredProjects.length}</div>
      <div data-testid="total-stars">{totalStars}</div>
      <div data-testid="loading">{projectsLoading ? 'loading' : 'loaded'}</div>
      <div data-testid="error">{projectsError ?? 'no-error'}</div>
      <div data-testid="first">{projects[0]?.title}</div>
    </div>
  );
};

const Wrapper = ({ children }: { children: ReactNode }) => (
  <ProjectsProvider>{children}</ProjectsProvider>
);

describe('ProjectsContext', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  it('provides the build snapshot synchronously', () => {
    render(<TestComponent />, { wrapper: Wrapper });

    expect(screen.getByTestId('projects-count')).toHaveTextContent('2');
    expect(screen.getByTestId('featured-count')).toHaveTextContent('1');
    expect(screen.getByTestId('total-stars')).toHaveTextContent('7');
    expect(screen.getByTestId('loading')).toHaveTextContent('loaded');
    expect(screen.getByTestId('error')).toHaveTextContent('no-error');
    expect(screen.getByTestId('first')).toHaveTextContent('BeBitter');
  });

  it('never calls the GitHub API from the browser', () => {
    render(<TestComponent />, { wrapper: Wrapper });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('throws when used outside the provider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<TestComponent />)).toThrow(
      'useProjects must be used within a ProjectsProvider',
    );
    consoleSpy.mockRestore();
  });
});
