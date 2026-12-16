/* eslint-env mocha */
import assert from 'assert';
import { generatePackageLink } from '../../blocks/form/functions.js';

const EN = 'https://metlife.quadientcloud.com/app/eFormsMultiPackage/&FormNumber=';
const SP = 'https://eforms.metlife.com/wcm8/assembler.jsp?oid=';

describe('generatePackageLink', () => {
  it('English + TCA elective', () => {
    // english, spanish, tcaAuto, tcaElective, noTca, eftYes, eftNo, griefCoun, beneGriefCoun,
    // ers, deliverPromise, empathyServices, onlineSubYes, employerPaper, deathCertYes, deathCertNo
    const url = generatePackageLink(1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1);
    assert.strictEqual(url, `${EN}ClaimKit Online Flyer,GR-ER-CLAIM-INS-TCA,ES-GL-NW,GR-LTR-NW,`
      + 'Empathy MLA Flyer 1-Empathy_DTP,GR-TCA-E,GR-CLAIM-FRAUD,DIR-DEP-EFT,'
      + 'CS-GL-FORM-B-EFT-E,CS-GL-FORM-B-EFT-NE');
  });

  it('Spanish + TCA auto', () => {
    const url = generatePackageLink(0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1);
    assert.strictEqual(url, `${SP}52743,48274,52745,48278,48273,48283,48276,52751`);
  });

  it('returns empty string with no language', () => {
    assert.strictEqual(generatePackageLink(0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1), '');
  });
});
