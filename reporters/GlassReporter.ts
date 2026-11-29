import { Reporter, TestCase, TestResult, FullResult } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

interface TestRecord {
  title: string;
  file: string;
  status: string;
  duration: number;
  error?: string;
}

class GlassReporter implements Reporter {
  private results: TestRecord[] = [];
  private startTime = 0;

  onBegin() {
    this.startTime = Date.now();
  }

  onTestEnd(test: TestCase, result: TestResult) {
    this.results.push({
      title: test.title,
      file: path.basename(test.location.file),
      status: result.status,
      duration: result.duration,
      error: result.error?.message,
    });
  }

  onEnd(_result: FullResult) {
    const totalTime = ((Date.now() - this.startTime) / 1000).toFixed(2);
    const passed = this.results.filter((r) => r.status === 'passed').length;
    const failed = this.results.filter(
      (r) => r.status === 'failed' || r.status === 'timedOut'
    ).length;
    const skipped = this.results.filter((r) => r.status === 'skipped').length;

    const outDir = path.join(process.cwd(), 'custom-report');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
      path.join(outDir, 'index.html'),
      this.buildHtml(passed, failed, skipped, totalTime)
    );
    console.log(`\nCustom report saved: ${path.join(outDir, 'index.html')}\n`);
  }

  private cleanText(raw: string): string {
    return raw
      .replace(/\u001b\[[0-9;]*m/g, '')
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>');
  }

  private buildHtml(passed: number, failed: number, skipped: number, totalTime: string): string {
    const rows = this.results
      .map((r) => {
        const isPass = r.status === 'passed';
        const isFail = r.status === 'failed' || r.status === 'timedOut';
        const filterStatus = isFail ? 'failed' : r.status;
        const badgeColor = isPass ? '#F48031' : isFail ? '#e74c3c' : '#95a5a6';
        const errorHtml = r.error ? `<pre class="err">${this.cleanText(r.error)}</pre>` : '';

        return `
        <tr class="test-row" data-status="${filterStatus}">
          <td>${this.cleanText(r.file)}</td>
          <td>
            <div>${this.cleanText(r.title)}</div>
            ${errorHtml}
          </td>
          <td><span class="badge" style="background:${badgeColor};">${r.status.toUpperCase()}</span></td>
          <td>${(r.duration / 1000).toFixed(2)}s</td>
        </tr>`;
      })
      .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ParaBank Automation Report</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', sans-serif; }
    body {
      min-height: 100vh;
      color: #fff;
      padding: 40px 20px;
      background:
        radial-gradient(circle at 15% 20%, rgba(244, 128, 49, 0.25), transparent 35%),
        radial-gradient(circle at 85% 20%, rgba(52, 152, 219, 0.22), transparent 35%),
        linear-gradient(135deg, #12161f 0%, #1f2937 100%);
    }
    .container { max-width: 1100px; margin: 0 auto; }
    header {
      border-bottom: 2px solid #F48031;
      padding-bottom: 15px;
      margin-bottom: 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    h1 { color: #F48031; font-size: 26px; }
    .meta { font-size: 14px; color: #cbd5e1; }

    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 18px;
      margin-bottom: 28px;
    }
    .card {
      background: rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 14px;
      padding: 20px;
      text-align: center;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.35);
    }
    .card h3 { font-size: 13px; text-transform: uppercase; color: #cbd5e1; margin-bottom: 8px; }
    .card .num { font-size: 32px; font-weight: 700; }
    .pass-text { color: #F48031; }
    .fail-text { color: #e74c3c; }

    .tabs { margin-bottom: 18px; display: flex; gap: 10px; }
    .tab-btn {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #fff;
      padding: 8px 18px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }
    .tab-btn.active { background: #F48031; border-color: #F48031; color: #12161f; }

    table {
      width: 100%;
      border-collapse: collapse;
      background: rgba(255, 255, 255, 0.06);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 12px;
      overflow: hidden;
    }
    th, td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      vertical-align: top;
    }
    th { background: rgba(244, 128, 49, 0.18); color: #F48031; font-size: 13px; text-transform: uppercase; }
    .badge { padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; color: #12161f; }
    .err {
      margin-top: 10px;
      background: rgba(231, 76, 60, 0.15);
      border: 1px solid rgba(231, 76, 60, 0.4);
      padding: 10px;
      border-radius: 6px;
      color: #fca5a5;
      font-size: 12px;
      white-space: pre-wrap;
      overflow-x: auto;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>ParaBank Execution Summary</h1>
      <div class="meta">Duration: ${totalTime}s | Date: ${new Date().toLocaleDateString()}</div>
    </header>

    <div class="cards">
      <div class="card"><h3>Total Tests</h3><div class="num">${this.results.length}</div></div>
      <div class="card"><h3>Passed</h3><div class="num pass-text">${passed}</div></div>
      <div class="card"><h3>Failed</h3><div class="num fail-text">${failed}</div></div>
      <div class="card"><h3>Skipped</h3><div class="num">${skipped}</div></div>
    </div>

    <div class="tabs">
      <button class="tab-btn active" onclick="filterRows('all', this)">All</button>
      <button class="tab-btn" onclick="filterRows('passed', this)">Passed</button>
      <button class="tab-btn" onclick="filterRows('failed', this)">Failed</button>
    </div>

    <table>
      <thead>
        <tr>
          <th>Suite</th>
          <th>Test Case</th>
          <th>Status</th>
          <th>Time</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>

  <script>
    function filterRows(status, btn) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.test-row').forEach(row => {
        row.style.display = (status === 'all' || row.dataset.status === status) ? '' : 'none';
      });
    }
  </script>
</body>
</html>`;
  }
}

export default GlassReporter;