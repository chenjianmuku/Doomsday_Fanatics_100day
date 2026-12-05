const fs=require('fs');
let old=fs.readFileSync('tests/runtime.cjs','utf8');let pre=old.slice(0,old.indexOf(" test('初始状态"));
pre=pre.replaceAll('V1.2','V1.3').replace("eready:0,ehit:0,edead:0","eready:0,ehit:0,edead:0,ezone:0,eblood:1");
fs.writeFileSync('tests/v13-runtime.cjs',pre+fs.readFileSync('build/v13-tests.txt','utf8'));
