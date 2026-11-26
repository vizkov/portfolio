// Worker entry point. The two JSON files are written by `npm run knowledge` and bundled at deploy.
import files from './files.json';
import knowledge from './knowledge.json';
import { createWorker } from './app.mjs';

export default createWorker(knowledge, { files });
