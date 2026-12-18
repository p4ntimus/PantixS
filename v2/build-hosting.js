import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
// Only the public Firebase Web SDK identifiers belong in the static build.
process.env.PANTIXS_MODE='staging';
const config=JSON.parse(process.env.PANTIXS_WEB_CONFIG || '{}');
assert.equal(config.projectId,'pantixs-test','Set PANTIXS_WEB_CONFIG for pantixs-test');
delete process.env.PANTIXS_VAPID_PUBLIC;
await import('./build.js');
const expected=['app.js','icon-1024.png','icon-512.png','index.html','manifest.webmanifest','style.css'];
assert.deepEqual(readdirSync('dist').sort(),expected);
const js=readFileSync('dist/app.js','utf8');
assert(js.includes('pantixs-test.firebaseapp.com'));
assert(!/PRIVATE KEY|demo-pantixs|testkonto-|PANTIXS_SERVICE_ACCOUNT/.test(js));
assert.equal(JSON.parse(readFileSync('firebase.hosting.json')).hosting.site,'pantixs-test');
