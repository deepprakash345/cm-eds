/* eslint-env mocha */
import { executeTestInFolder, testBasicMarkup, testDynamism } from './testUtils.js';

executeTestInFolder(
  './test/unit/fixtures/custom-components/',
  (filePath, urlMode) => testBasicMarkup(filePath, urlMode, ['star-rating']),
);
executeTestInFolder('./test/unit/fixtures/custom-components-dynamic/', testDynamism);
