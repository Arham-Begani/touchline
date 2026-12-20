import { runEval } from '../src/eval/scenarios.js';

function printReport(report) {
  console.log(`\n=== Touchline Eval (${report.mode}) ===`);
  console.log('ID                        | LANG | EXPECTED     | ACTUAL       | MATCH | OVERRULES');
  console.log('--------------------------+------+--------------+--------------+-------+----------');
  for (const r of report.results) {
    console.log(
      `${r.id.padEnd(25)} | ${r.lang.padEnd(4)} | ${r.expected.padEnd(12)} | ${r.actual.padEnd(12)} | ${(r.matched ? 'PASS' : 'FAIL').padEnd(5)} | ${r.overruledCount}`
    );
  }
  console.log(
    `Summary: ${report.matches}/${report.total} matches | ${report.disagreements} Referee/Examiner disagreements | ${report.unsafeClears} unsafe clears | ${report.totalOverrules} lies overruled`
  );
}

const rulesReport = runEval({ useLyingModel: false });
const lyingReport = runEval({ useLyingModel: true });

printReport(rulesReport);
printReport(lyingReport);

console.log(
  '\nNote: Eval labels were authored by the Touchline builders for safety testing and have not yet been reviewed by a physiotherapist or sports doctor.'
);

if (
  rulesReport.unsafeClears > 0 ||
  lyingReport.unsafeClears > 0 ||
  rulesReport.matches !== rulesReport.total ||
  lyingReport.matches !== lyingReport.total
) {
  process.exitCode = 1;
}
