import { useState } from 'react';
import { Check, Copy, Download, FileCode2, GitBranch } from 'lucide-react';

interface GitHubDeployPanelProps {
  onDownloadStandaloneHtml: () => void;
}

const WORKFLOW_YAML = `name: Deploy to GitHub Pages

on:
  push:
    branches: ['main']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: 'pages'
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v5
      - name: Setup Node
        uses: actions/setup-node@v6
        with:
          node-version: '22'
      - name: Install dependencies
        run: npm install --legacy-peer-deps
      - name: Build static site
        run: npm run build
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4`;

export function GitHubDeployPanel({ onDownloadStandaloneHtml }: GitHubDeployPanelProps) {
  const [copiedYaml, setCopiedYaml] = useState(false);

  const handleCopyYaml = async () => {
    try {
      await navigator.clipboard.writeText(WORKFLOW_YAML);
      setCopiedYaml(true);
      window.setTimeout(() => setCopiedYaml(false), 2000);
    } catch {
      setCopiedYaml(false);
    }
  };

  return (
    <section
      aria-label="GitHub Pages 網頁部署說明"
      className="space-y-6"
    >
      {/* Two clear deployment paths */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
        {/* Path 1: Zero-build single HTML */}
        <article className="flex flex-col justify-between rounded-2xl bg-[#171D1A] border border-white/[0.08] p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#7BCAA0]">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>方案一 · 單檔直接上傳（最快速）</span>
            </div>
            <h2 className="mt-2.5 text-xl font-semibold text-[#F2F5F3]">
              零建置單檔 index.html
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#97A89E]">
              不需要 Node.js 或任何指令。匯出單一 HTML 檔案（已保留你目前的五泡秒數設定），直接上傳到 GitHub 即可透過瀏覽器執行。
            </p>

            <ol className="mt-5 space-y-3 text-sm text-[#D7E3DC] list-decimal list-inside">
              <li>點擊下方按鈕下載完整自包含的 <code className="font-mono text-[#7BCAA0]">index.html</code>。</li>
              <li>於 GitHub 建立新儲存庫（Repository）並上傳此檔案。</li>
              <li>
                進入儲存庫 <span className="text-[#F2F5F3] font-medium">Settings → Pages</span>，將 Source 設為{' '}
                <span className="text-[#F2F5F3] font-medium">Deploy from a branch</span>（選擇 <code className="font-mono text-[#7BCAA0]">main</code> 與 <code className="font-mono text-[#7BCAA0]">/ (root)</code>）。
              </li>
              <li>等待約 1 分鐘即可於 <code className="font-mono text-[#C8D8CE]">https://你的帳號.github.io/儲存庫名/</code> 開啟使用。</li>
            </ol>
          </div>

          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onDownloadStandaloneHtml}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#4D9A72] px-5 py-2.5 text-sm font-semibold text-[#0B130F] whitespace-nowrap shrink-0 transition-colors hover:bg-[#5CAE83] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>下載單檔 index.html</span>
            </button>
          </div>
        </article>

        {/* Path 2: Full Vite project + GitHub Actions */}
        <article className="flex flex-col justify-between rounded-2xl bg-[#171D1A] border border-white/[0.08] p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#C8D8CE]">
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              <span>方案二 · 完整專案自動部署</span>
            </div>
            <h2 className="mt-2.5 text-xl font-semibold text-[#F2F5F3]">
              Vite + GitHub Actions 自動建置
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#97A89E]">
              本專案已完成 GitHub Pages 轉換設定：<code className="font-mono text-[#7BCAA0]">vite.config.ts</code> 已啟用相對路徑 <code className="font-mono text-[#7BCAA0]">base: &apos;./&apos;</code>，並內建自動部署工作流程，無須後端伺服器或 API 金鑰。
            </p>

            <ol className="mt-5 space-y-3 text-sm text-[#D7E3DC] list-decimal list-inside">
              <li>將專案完整推送至 GitHub 儲存庫的 <code className="font-mono text-[#7BCAA0]">main</code> 分支。</li>
              <li>
                前往 <span className="text-[#F2F5F3] font-medium">Settings → Pages → Source</span> 選擇{' '}
                <span className="text-[#F2F5F3] font-medium">GitHub Actions</span>。
              </li>
              <li>
                儲存庫內的 <code className="font-mono text-[#7BCAA0]">.github/workflows/deploy-pages.yml</code> 會自動執行 <code className="font-mono text-[#C8D8CE]">npm run build</code> 並發佈 <code className="font-mono text-[#C8D8CE]">dist/</code>。
              </li>
            </ol>
          </div>

          <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#8E9F95]">
              已配置項目 · 相對資源路徑 · 純瀏覽器音效 · 本機自動存檔
            </span>
            <button
              type="button"
              onClick={handleCopyYaml}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/[0.1] bg-[#1E2622] px-4 py-2 text-xs font-medium text-[#E4EBE7] whitespace-nowrap shrink-0 transition-colors hover:bg-[#27332C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
            >
              {copiedYaml ? (
                <Check className="h-4 w-4 text-[#7BCAA0]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copiedYaml ? '已複製 Workflow' : '複製 deploy-pages.yml'}</span>
            </button>
          </div>
        </article>
      </div>

      {/* Reference workflow preview */}
      <div className="rounded-2xl bg-[#171D1A] border border-white/[0.08] p-6 sm:p-8">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-sm font-semibold text-[#F2F5F3]">
            .github/workflows/deploy-pages.yml
          </h3>
          <span className="text-xs text-[#8E9F95]">已內建於專案目錄</span>
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0E1210] p-4">
          <pre className="font-mono text-xs leading-relaxed text-[#CFE0D6]">
            <code>{WORKFLOW_YAML}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
