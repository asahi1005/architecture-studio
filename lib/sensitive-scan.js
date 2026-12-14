'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SENSITIVE_NAME = /(^|[/\\])(\.env(?:\..+)?|id_(?:rsa|dsa|ecdsa|ed25519)|.*\.(?:pem|p12|pfx|key)|credentials(?:\..+)?|secrets?(?:\..+)?)$/i;
const CONTENT_PATTERNS = [
  ['private key', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----/],
  ['GitHub fine-grained token', /\bgithub_pat_[A-Za-z0-9_]{20,}\b/],
  ['AI API key', /\b(?:sk-(?:proj-|ant-)?|xai-)[A-Za-z0-9_-]{20,}\b/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ['Google API key', /\bAIza[A-Za-z0-9_-]{35}\b/],
  ['connection credentials', /\b[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:[^/\s@]+@/i],
  ['unquoted secret assignment', /(?:^|[\s,{])(?:[A-Za-z0-9_-]*[_-])?(?:password|passwd|secret|token|api[_-]?key|access[_-]?key)\s*[:=]\s*[^"'\s#][^\s#,;]{3,}/im],
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['GitHub token', /\bgh[opusr]_[A-Za-z0-9_]{20,}\b/],
  ['AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['generic secret assignment', /\b(?:api[_-]?key|secret|password|token)\s*[:=]\s*["'][^"'\r\n]{8,}["']/i]
];

function scanSensitive(workspaceRoot, relativeFiles, maxBytes = 512 * 1024) {
  const findings = [];
  for (const relativeFile of relativeFiles) {
    if (SENSITIVE_NAME.test(relativeFile)) findings.push({ file: relativeFile, reason: 'sensitive filename' });
    const absolute = path.resolve(workspaceRoot, relativeFile);
    let content;
    try {
      if (!absolute.startsWith(path.resolve(workspaceRoot) + path.sep)) throw new Error('outside workspace');
      let stat;
      try { stat = fs.lstatSync(absolute); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
      if (!stat.isFile() || !fs.realpathSync(absolute).startsWith(fs.realpathSync(workspaceRoot) + path.sep)) throw new Error('unsafe file');
      if (stat.size > maxBytes) throw new Error('file exceeds scan limit');
      const bytes = fs.readFileSync(absolute);
      if (bytes.length > maxBytes || bytes.includes(0)) throw new Error('large or binary file');
      content = bytes.toString('utf8');
    } catch {
      findings.push({ file: relativeFile, reason: 'file cannot be safely scanned' });
      continue;
    }
    for (const [reason, pattern] of CONTENT_PATTERNS) {
      if (pattern.test(content)) findings.push({ file: relativeFile, reason });
    }
  }
  return findings;
}

function redactDiff(diff) {
  return diff.split('\n').map(line => CONTENT_PATTERNS.some(([, pattern]) => pattern.test(line))
    ? '[sensitive line hidden]' : line).join('\n');
}

function scanContent(file, content) {
  const findings = [];
  if (SENSITIVE_NAME.test(file)) findings.push({file, reason:'sensitive filename'});
  for (const [reason, pattern] of CONTENT_PATTERNS) if (pattern.test(content)) findings.push({file, reason});
  return findings;
}
module.exports = { scanSensitive, redactDiff, scanContent };
