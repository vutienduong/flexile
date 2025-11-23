"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { useEffect, useState } from "react";

interface GitHubIssueData {
  number: number;
  title: string;
  state: string;
  user: {
    login: string;
    avatar_url: string;
  };
  created_at: string;
  updated_at: string;
  labels: Array<{
    name: string;
    color: string;
  }>;
  pull_request?: unknown;
}

interface GitHubHoverCardProps {
  owner: string;
  repo: string;
  number: number;
  children: React.ReactNode;
}

export function GitHubHoverCard({ owner, repo, number, children }: GitHubHoverCardProps) {
  const [data, setData] = useState<GitHubIssueData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGitHubData = async () => {
    if (data || loading) return; // Don't fetch if already loaded or loading

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues/${number}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const issueData: GitHubIssueData = await response.json();
      setData(issueData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  const isPullRequest = data?.pull_request !== undefined;
  const type = isPullRequest ? "Pull Request" : "Issue";

  return (
    <HoverCard openDelay={300} closeDelay={100}>
      <HoverCardTrigger asChild onMouseEnter={fetchGitHubData}>
        {children}
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        {loading && (
          <div className="flex items-center justify-center p-4">
            <div className="text-muted-foreground text-sm">Loading...</div>
          </div>
        )}

        {error && (
          <div className="p-2">
            <p className="text-destructive text-sm">Failed to load {type.toLowerCase()}</p>
          </div>
        )}

        {data && !loading && !error && (
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <img src={data.user.avatar_url} alt={data.user.login} className="h-8 w-8 rounded-full" />
              <div className="flex-1 overflow-hidden">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {owner}/{repo}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      data.state === "open"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                        : "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100"
                    }`}
                  >
                    {data.state}
                  </span>
                </div>
                <h4 className="mt-1 font-semibold leading-tight">
                  {type} #{number}: {data.title}
                </h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  Opened by {data.user.login}
                </p>
                {data.labels.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {data.labels.map((label) => (
                      <span
                        key={label.name}
                        className="rounded-full px-2 py-0.5 text-xs"
                        style={{
                          backgroundColor: `#${label.color}20`,
                          color: `#${label.color}`,
                        }}
                      >
                        {label.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  );
}
