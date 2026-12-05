const path=require('path');
require('esbuild').buildSync({stdin:{contents:"window.AudioEngine=require('scratch-audio')",resolveDir:path.resolve(__dirname,'..')},bundle:true,platform:'browser',outfile:path.resolve(__dirname,'../build/audio.js'),minify:true});
