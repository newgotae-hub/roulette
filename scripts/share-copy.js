'use strict';

// The invitation dialog is available even before the public share dialog
// loads. Reuse its labels at build time without shipping another request.
const source=require('node:fs').readFileSync(require.resolve('../assets/js/pick-share.js'),'utf8');
module.exports=JSON.parse(source.split('/* share-copy */')[1].split('/* /share-copy */')[0]);
