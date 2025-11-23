"use client";

import { GitHubHoverCard } from "./GitHubHoverCard";

interface GitHubLink {
  owner: string;
  repo: string;
  number: number;
  url: string;
  displayText: string;
}

interface ParsedPart {
  type: "text" | "github";
  content: string;
  githubData?: GitHubLink;
}

function parseGitHubUrls(text: string): ParsedPart[] {
  // Match GitHub URLs for issues and pull requests
  const githubRegex = /https?:\/\/github\.com\/([^\/]+)\/([^\/]+)\/(?:issues|pull)\/(\d+)/g;

  const parts: ParsedPart[] = [];
  let lastIndex = 0;
  let match;

  while ((match = githubRegex.exec(text)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      parts.push({
        type: "text",
        content: text.slice(lastIndex, match.index),
      });
    }

    // Add GitHub link
    const [url, owner, repo, number] = match;
    parts.push({
      type: "github",
      content: url,
      githubData: {
        owner,
        repo,
        number: parseInt(number, 10),
        url,
        displayText: `${owner}/${repo}#${number}`,
      },
    });

    lastIndex = match.index + url.length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push({
      type: "text",
      content: text.slice(lastIndex),
    });
  }

  // If no GitHub URLs found, return the original text as a single part
  if (parts.length === 0) {
    parts.push({
      type: "text",
      content: text,
    });
  }

  return parts;
}

interface LineItemDescriptionProps {
  description: string;
}

export function LineItemDescription({ description }: LineItemDescriptionProps) {
  const parts = parseGitHubUrls(description);

  return (
    <>
      {parts.map((part, index) => {
        if (part.type === "text") {
          return <span key={index}>{part.content}</span>;
        }

        if (part.type === "github" && part.githubData) {
          return (
            <GitHubHoverCard
              key={index}
              owner={part.githubData.owner}
              repo={part.githubData.repo}
              number={part.githubData.number}
            >
              <a
                href={part.githubData.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline dark:text-blue-400"
              >
                {part.githubData.displayText}
              </a>
            </GitHubHoverCard>
          );
        }

        return null;
      })}
    </>
  );
}
