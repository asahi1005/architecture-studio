'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {scanSensitive,scanContent} = require('../lib/sensitive-scan');
const {validateArchitecture,deriveStatus} = require('../lib/architecture-store');
const {renderDiagram} = require('../lib/diagram');
test('synthetic credentials and oversized files are blocked', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'arch-security-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const cases = [
    'github_pat_'+'a'.repeat(40), 'sk-proj-'+'a'.repeat(40),
    'xoxb-'+'1'.repeat(20), 'AIza'+'a'.repeat(35),
    '-----BEGIN ENCRYPTED PRIVATE KEY-----', '-----BEGIN DSA PRIVATE KEY-----',
    '-----BEGIN PGP PRIVATE KEY BLOCK-----', 'password: Synthetic123!',
    'DB_PASSWORD=Synthetic123!', 'postgres://admin:fake@host',
    'AKIA'+'A'.repeat(16), 'token = "synthetic-value"'
  ];
  for (const [i,value] of cases.entries()) assert.ok(scanContent('fixture.txt',value).length,'case '+i);
  fs.writeFileSync(path.join(root,'large.txt'),'a'.repeat(512*1024+1));
  assert.ok(scanSensitive(root,['large.txt']).length);
  fs.mkdirSync(path.join(root,'src'));
  assert.equal(deriveStatus({files:['src']},root),'planned');
});
test('malformed models and unsafe paths return validation errors',()=>{
  const base={version:1,name:'test'};
  for(const modules of [undefined,{},[null],[{id:'a',name:'A',files:['x'],dependsOn:{}}]]) assert.ok(validateArchitecture({...base,modules}).length);
  for(const file of ['../../etc/passwd','/etc/passwd','C:\\Windows\\file','..\\outside']) assert.ok(validateArchitecture({...base,modules:[{id:'a',name:'A',files:[file]}]}).length);
});
test('mixed groups do not overlap and node IDs survive insertion',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'arch-layout-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const modules=[{id:'a',name:'A · Client',files:['a.c']},{id:'auth',name:'Auth',group:'Auth',files:['auth.c','auth.h','login.c']},{id:'b',name:'B · Server',files:['b.c']},{id:'d',name:'D · Shared',files:['d.c']}];
  const model={version:1,name:'test',modules};
  const html=renderDiagram(model,root);
  const boxes=[...html.matchAll(/class="zone"[^>]*style="left:(\d+)px;top:(\d+)px;width:(\d+)px;height:(\d+)px/g)].map(m=>m.slice(1).map(Number));
  assert.equal(boxes.length,4);
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
    const [x,y,w,h]=boxes[i], [a,b,c,d]=boxes[j];
    assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);
  }
  const id=html.match(/<option value="([^"]+)">a\.c<\/option>/)[1];
  modules[0].files.unshift('new.c');
  assert.equal(renderDiagram(model,root).match(/<option value="([^"]+)">a\.c<\/option>/)[1],id);
});
