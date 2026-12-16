/* eslint-env mocha */
import assert from 'assert';
import { generatePackageLink } from '../../blocks/form/functions.js';

const EN = 'https://metlife.quadientcloud.com/app/eFormsMultiPackage/&FormNumber=';
const SP = 'https://eforms.metlife.com/wcm8/assembler.jsp?oid=';

const ORDER = ['english', 'spanish', 'onlineSubYes', 'employerPaper', 'eftYes', 'tcaAuto', 'tcaElective',
  'noTca', 'griefCoun', 'beneGriefCoun', 'ers', 'deliverPromise', 'empathy', 'gvul', 'towerYes',
  'towerNo', 'deathCertYes', 'deathCertNo', 'conciergeYes', 'eftNo'];
const call = (o) => generatePackageLink(...ORDER.map((k) => o[k]));

describe('generatePackageLink', () => {
  it('English + TCA elective + online sub + EFT yes', () => {
    const r = call({
      english: '1', onlineSubYes: '1', tcaElective: '1', eftYes: '1', deathCertNo: '1',
    });
    assert.strictEqual(r, `${EN}ClaimKit Online Flyer,GR-LTR-NW,GR-TCA-E,GR-CLAIM-FRAUD,DIR-DEP-EFT,CS-GL-FORM-B-EFT-E,CS-GL-FORM-B-EFT-NE`);
  });

  it('Spanish + no TCA', () => {
    const r = call({
      spanish: 1, noTca: 1, deathCertNo: 1, eftNo: 1,
    });
    assert.strictEqual(r, `${SP}52749,48273,48291`);
  });

  it('Spanish with employer paper, TCA elective, grief, ERS and promise', () => {
    const r = call({
      spanish: '1', employerPaper: '1', tcaElective: '1', griefCoun: '1', ers: '1', deliverPromise: '1', deathCertYes: '1', eftYes: '1',
    });
    assert.strictEqual(r, `${SP}52743,48274,52746,52750,48279,48273,74622,48276,52751`);
  });

  it('English flyer and alternate claim form', () => {
    const r = call({
      english: 1, noTca: 1, beneGriefCoun: 1, ers: 1, empathy: 1, deathCertYes: 1, eftNo: 1, employerPaper: 1,
    });
    assert.strictEqual(r, `${EN}GR-ER-CLAIM-INS,ES-GL-NW,GR-LTR-NW,Empathy MLA Flyer 11 -Empathy_Beneficiary Grief_ERS,GR-CLAIM-FRAUD,CS-GL-FORM-C-ALT-E,CS-GL-FORM-C-ALT-NE`);
  });

  it('returns empty string when no language is selected', () => {
    assert.strictEqual(call({ tcaElective: '1', onlineSubYes: '1' }), '');
    assert.strictEqual(call({}), '');
    assert.strictEqual(generatePackageLink(), '');
  });

  it('treats only 1 / "1" as checked', () => {
    ['0', 0, '', null, undefined, 'true', true, 2].forEach((v) => {
      assert.strictEqual(call({ english: v, spanish: v }), '');
    });
    assert.strictEqual(call({ english: 1 }), `${EN}GR-CLAIM-FRAUD`);
    assert.strictEqual(call({ english: '0', spanish: '1' }), `${SP}48273`);
  });

  it('English wins when both languages are checked', () => {
    assert.ok(call({ english: 1, spanish: 1 }).startsWith(EN));
  });
});
