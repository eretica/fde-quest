#!/usr/bin/env node
/**
 * ドキュメント単一ソース同期（SSOT）＆ 構造・鮮度検証ハーネス
 *
 * 使い方:
 *   node scripts/sync-docs.mjs          # src/data/releaseNotes.ts から CHANGELOG.md と README.md を自動同期
 *   node scripts/sync-docs.mjs --check  # 差分チェック(FAIL) + 参照パス検証(FAIL) + 鮮度/行数チェック(WARN)
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK_ONLY = process.argv.includes('--check');

const RELEASE_NOTES_PATH = join(ROOT, 'src/data/releaseNotes.ts');
const CHANGELOG_PATH = join(ROOT, 'docs/CHANGELOG.md');
const README_PATH = join(ROOT, 'README.md');

const START_MARKER = '<!-- MILESTONES:START -->';
const END_MARKER = '<!-- MILESTONES:END -->';

function loadReleaseNotes() {
  const src = readFileSync(RELEASE_NOTES_PATH, 'utf8');
  const stripped = src
    .replace(/export\s+interface\s+[\s\S]*?\n\}\n?/g, '')
    .replace(/export\s+const\s+APP_VERSION\s*=\s*/g, 'const APP_VERSION = ')
    .replace(
      /export\s+const\s+RELEASE_MILESTONES\s*:\s*readonly\s+ReleaseMilestone\[\]\s*=\s*/g,
      'const RELEASE_MILESTONES = '
    )
    .replace(/\s+as\s+const\s*;/g, ';');
  const fn = new Function(`${stripped}\nreturn { APP_VERSION, RELEASE_MILESTONES };`);
  const data = fn();
  if (!data?.APP_VERSION || !Array.isArray(data?.RELEASE_MILESTONES)) {
    throw new Error('src/data/releaseNotes.ts のパースに失敗しました。');
  }
  return data;
}

function renderChangelog(appVersion, milestones) {
  const sections = milestones.map((m) => {
    const impactLines = m.impact.map((it) => `  - ${it}`).join('\n');
    return [
      `## ${m.version}（${m.date}）— ${m.title}`,
      '',
      '- **課題（Before）**',
      `  - ${m.problem}`,
      '- **設計判断・実装（After）**',
      `  - ${m.solution}`,
      '- **定量効果・検証結果**',
      impactLines,
    ].join('\n');
  });

  return [
    '<!-- AUTO-GENERATED from src/data/releaseNotes.ts. Do not edit manually; run `npm run docs:sync`. -->',
    '# CHANGELOG — FDEクエスト 開発マイルストーン',
    '',
    '大きな設計判断・パフォーマンス改善・UX 刷新を、**課題（Before）→ 設計判断と実装（After）→ 定量効果** の形式で記録しています。',
    `同じ内容はアプリ内ヘッダーの **\`${appVersion}\` ボタン（スマホはメニュー内「更新履歴」）** からも閲覧できます。`,
    '',
    '---',
    '',
    sections.join('\n\n---\n\n'),
    '',
  ].join('\n');
}

function renderReadmeMilestonesBlock(appVersion, milestones) {
  const rows = milestones.map((m) => {
    const shortCat = m.category.split(' / ')[0];
    const summary = `${m.problem.replace(/。$/, '')} → ${m.solution.replace(/。$/, '')}`;
    const impact = m.impact.join('／');
    return `| **${m.version}** | ${shortCat} | ${summary} | ${impact} |`;
  });

  return [
    START_MARKER,
    `大きな設計判断と改善を「**課題（Before）→ 設計・実装（After）→ 定量結果**」でまとめています（詳細アーカイブ：[\`docs/CHANGELOG.md\`](docs/CHANGELOG.md) ／ 公開アプリ内のヘッダー **\`${appVersion}\`** ボタンからも閲覧可能）。`,
    '',
    '| Version | 領域 | 課題（Before）→ 設計判断・実装（After） | 定量効果・検証結果 |',
    '|---|---|---|---|',
    ...rows,
    END_MARKER,
  ].join('\n');
}

function replaceReadmeBlock(readmeText, nextBlock) {
  const s = readmeText.indexOf(START_MARKER);
  const e = readmeText.indexOf(END_MARKER);
  if (s < 0 || e < 0 || e < s) {
    throw new Error(`README.md に ${START_MARKER} ... ${END_MARKER} マーカーが見つかりません。`);
  }
  return `${readmeText.slice(0, s)}${nextBlock}${readmeText.slice(e + END_MARKER.length)}`;
}

/** ドキュメント内の相対リンク・明示コードパスが実在するか検証する（Structural Doc Linter） */
function checkDocReferences() {
  const targets = ['AGENTS.md', 'docs/HANDOFF.md', 'docs/adr/INDEX.md', 'README.md'];
  const errors = [];

  for (const rel of targets) {
    const full = join(ROOT, rel);
    if (!existsSync(full)) {
      errors.push(`必須ドキュメントが見つかりません: ${rel}`);
      continue;
    }
    const baseDir = dirname(full);
    const lines = readFileSync(full, 'utf8').split('\n');
    let inFence = false;

    lines.forEach((line, idx) => {
      if (line.trim().startsWith('```')) {
        inFence = !inFence;
        return;
      }
      if (inFence) return;

      // 1) Markdown 相対リンク [label](path)
      const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;
      for (const m of line.matchAll(linkRe)) {
        const rawHref = m[1].trim().split('#')[0].split('?')[0];
        if (
          !rawHref ||
          rawHref.startsWith('http://') ||
          rawHref.startsWith('https://') ||
          rawHref.startsWith('mailto:') ||
          rawHref.startsWith('#')
        ) {
          continue;
        }
        const resolved = resolve(baseDir, rawHref);
        if (!existsSync(resolved)) {
          errors.push(`${rel}:${idx + 1} — リンク先が存在しません: (${rawHref})`);
        }
      }

      // 2) バッククォート内の明示プロジェクトパス（glob・プレースホルダ・コマンド引数は除外）
      const codeRe = /`((?:src|docs|scripts|server|evals)\/[A-Za-z0-9_./-]+)`/g;
      for (const m of line.matchAll(codeRe)) {
        const p = m[1];
        if (p.includes('*') || p.includes('{') || p.includes('<') || p.endsWith('/')) continue;
        // 拡張子付きファイルパスのみ対象（概念的な省略表記の誤爆を防ぐ）
        if (!/\.[a-z0-9]+$/i.test(p)) continue;
        // 旧構成警告の文言など、明示的に廃止済みと注記されている行は除外
        if (line.includes('Deprecated') || line.includes('廃止') || line.includes('撤去')) continue;
        if (!existsSync(join(ROOT, p))) {
          errors.push(`${rel}:${idx + 1} — 参照ファイルが存在しません: \`${p}\``);
        }
      }
    });
  }
  return errors;
}

/** 鮮度ウォーターマーク＆スリム化チェック（Soft WARN：ビルドは止めない） */
function checkFreshnessAndSlimness() {
  const warnings = [];
  const agentsLines = readFileSync(join(ROOT, 'AGENTS.md'), 'utf8').split('\n').length;
  const handoffLines = readFileSync(join(ROOT, 'docs/HANDOFF.md'), 'utf8').split('\n').length;

  if (agentsLines > 100) {
    warnings.push(`AGENTS.md が ${agentsLines} 行あります（推奨 100 行以内）。不要なルールを棚卸ししてください。`);
  }
  if (handoffLines > 60) {
    warnings.push(`docs/HANDOFF.md が ${handoffLines} 行あります（上限 60 行以内）。要約を圧縮してください。`);
  }

  try {
    const lastHandoffHash = execSync('git log -n 1 --format=%H -- docs/HANDOFF.md', {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (lastHandoffHash) {
      const featCommits = execSync(
        `git log ${lastHandoffHash}..HEAD --oneline --grep="^feat"`,
        { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
      )
        .trim()
        .split('\n')
        .filter(Boolean);
      if (featCommits.length >= 3) {
        warnings.push(
          `docs/HANDOFF.md の最終更新以降に feat コミットが ${featCommits.length} 件あります。区切りで最新化を検討してください。`
        );
      }
    }
  } catch {
    // git 未初期化環境ではスキップ
  }
  return warnings;
}

function main() {
  const { APP_VERSION, RELEASE_MILESTONES } = loadReleaseNotes();
  const expectedChangelog = renderChangelog(APP_VERSION, RELEASE_MILESTONES);
  const currentReadme = readFileSync(README_PATH, 'utf8');
  const expectedReadme = replaceReadmeBlock(
    currentReadme,
    renderReadmeMilestonesBlock(APP_VERSION, RELEASE_MILESTONES)
  );

  if (!CHECK_ONLY) {
    writeFileSync(CHANGELOG_PATH, expectedChangelog, 'utf8');
    writeFileSync(README_PATH, expectedReadme, 'utf8');
    console.log(`✅ docs:sync 完了 (${APP_VERSION}, ${RELEASE_MILESTONES.length} マイルストーンを CHANGELOG.md / README.md へ同期)`);
    return;
  }

  const failures = [];
  const actualChangelog = existsSync(CHANGELOG_PATH) ? readFileSync(CHANGELOG_PATH, 'utf8') : '';
  if (actualChangelog !== expectedChangelog) {
    failures.push(
      'docs/CHANGELOG.md が src/data/releaseNotes.ts と不一致です。修復: `npm run docs:sync` を実行してください。'
    );
  }
  if (currentReadme !== expectedReadme) {
    failures.push(
      'README.md のマイルストーン表が src/data/releaseNotes.ts と不一致です。修復: `npm run docs:sync` を実行してください。'
    );
  }

  failures.push(...checkDocReferences());

  const warnings = checkFreshnessAndSlimness();
  for (const w of warnings) {
    console.warn(`⚠ [docs:check WARN] ${w}`);
  }

  if (failures.length > 0) {
    console.error('❌ [docs:check FAIL] ドキュメント整合性エラー:');
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log(`✅ docs:check PASS (SSOT同期OK・参照パス健全・WARN ${warnings.length}件)`);
}

main();
