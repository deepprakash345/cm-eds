/**
 * Get Full Name
 * @name getFullName Concats first name and last name
 * @param {string} firstname in Stringformat
 * @param {string} lastname in Stringformat
 * @return {string}
 */
function getFullName(firstname, lastname) {
  return `${firstname} ${lastname}`.trim();
}

/**
 * Custom submit function
 * @param {scope} globals
 */
function submitFormArrayToString(globals) {
  const data = globals.functions.exportData();
  Object.keys(data).forEach((key) => {
    if (Array.isArray(data[key])) {
      data[key] = data[key].join(',');
    }
  });
  globals.functions.submitForm(data, true, 'application/json');
}

/**
 * Calculate the number of days between two dates.
 * @param {*} endDate
 * @param {*} startDate
 * @returns {number} returns the number of days between two dates
 */
function days(endDate, startDate) {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

  // return zero if dates are valid
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }

  const diffInMs = Math.abs(end.getTime() - start.getTime());
  return Math.floor(diffInMs / (1000 * 60 * 60 * 24));
}

const PKG_URL_EN = 'https://metlife.quadientcloud.com/app/eFormsMultiPackage/&FormNumber=';
const PKG_URL_SP = 'https://eforms.metlife.com/wcm8/assembler.jsp?oid=';

const CLAIM_KIT_FLYERS = {
  none: {
    '011': 'Empathy MLA Flyer 1-Empathy_DTP',
    111: 'Empathy MLA Flyer 4-Empathy_DTP_ERS',
    101: 'Empathy MLA Flyer 7-Empathy_ERS',
    '001': 'Empathy MLA Flyer 8-Empathy',
    '010': 'NO Empathy MLA Flyer 13-DTP',
    110: 'NO Empathy MLA Flyer 16-DTP_ERS',
    100: 'NO Empathy MLA Flyer 19-ERS',
  },
  bene: {
    '011': 'Empathy MLA Flyer 10-Empathy_Beneficiary Grief_DTP',
    101: 'Empathy MLA Flyer 11 -Empathy_Beneficiary Grief_ERS',
    '001': 'Empathy MLA Flyer 12-Empathy_Beneficiary Grief',
    111: 'Empathy MLA Flyer 9-Empathy_Beneficiary Grief_DTP_ERS',
    110: 'NO Empathy MLA Flyer 20-Beneficiary Grief_DTP_ERS',
    '010': 'NO Empathy MLA Flyer 21-Beneficiary Grief_DTP',
    100: 'NO Empathy MLA Flyer 22-Beneficiary Grief_ERS',
    '000': 'NO Empathy MLA Flyer 23-Beneficiary Grief',
  },
  grief: {
    111: 'Empathy MLA Flyer 2-Empathy_Grief_DTP_ERS',
    '011': 'Empathy MLA Flyer 3-Empathy_Grief_DTP',
    101: 'Empathy MLA Flyer 5-Empathy_Grief_ERS',
    '001': 'Empathy MLA Flyer 6-Empathy_Grief',
    110: 'NO Empathy MLA Flyer 14-Grief_DTP_ERS',
    '010': 'NO Empathy MLA Flyer 15-Grief_DTP',
    100: 'NO Empathy MLA Flyer 17-Grief_ERS',
    '000': 'NO Empathy MLA Flyer 18-Grief',
  },
};

/**
 * Builds the MetLife claim package assembler link from the selected options.
 * Returns the English or Spanish assembler URL with the comma-separated form list,
 * or an empty string when neither language is selected. A checkbox counts as
 * checked only when its value is 1 or "1".
 * @param {*} english English language checkbox
 * @param {*} spanish Spanish language checkbox
 * @param {*} onlineSubYes Online submission "Yes" checkbox
 * @param {*} employerPaper Employer statement "Paper" checkbox
 * @param {*} eftYes EFT "Yes" checkbox
 * @param {*} tcaAuto TCA Auto checkbox
 * @param {*} tcaElective TCA Elective checkbox
 * @param {*} noTca No TCA checkbox
 * @param {*} griefCoun Grief counseling checkbox
 * @param {*} beneGriefCoun Beneficiary grief counseling checkbox
 * @param {*} ers Estate Resolution Services checkbox
 * @param {*} deliverPromise Deliver the Promise checkbox
 * @param {*} empathy Empathy Services checkbox
 * @param {*} gvul GVUL checkbox (not used by the source logic)
 * @param {*} towerYes MetLife Tower "Yes" checkbox (not used by the source logic)
 * @param {*} towerNo MetLife Tower "No" checkbox (not used by the source logic)
 * @param {*} deathCertYes Death certificate "Yes" checkbox
 * @param {*} deathCertNo Death certificate "No" checkbox
 * @param {*} conciergeYes Concierge "Yes" checkbox (not used by the source logic)
 * @param {*} eftNo EFT "No" checkbox
 * @returns {string} the assembler URL, or an empty string if no language is selected
 */
function generatePackageLink(
  english,
  spanish,
  onlineSubYes,
  employerPaper,
  eftYes,
  tcaAuto,
  tcaElective,
  noTca,
  griefCoun,
  beneGriefCoun,
  ers,
  deliverPromise,
  empathy,
  gvul,
  towerYes,
  towerNo,
  deathCertYes,
  deathCertNo,
  conciergeYes,
  eftNo,
) {
  const on = (v) => v === 1 || v === '1';
  const en = on(english);
  const sp = on(spanish);
  if (!en && !sp) return '';
  const elective = on(tcaElective);
  const auto = on(tcaAuto);
  const none = on(noTca);
  const grief = on(griefCoun);
  const bene = on(beneGriefCoun);
  const ersOn = on(ers);
  const promiseOn = on(deliverPromise);
  const empathyOn = on(empathy);
  const certYes = on(deathCertYes);
  const certNo = on(deathCertNo);
  const eftY = on(eftYes);
  const eftN = on(eftNo);
  const list = [];

  // 1 - Online Submission (English only; Spanish has none)
  if (on(onlineSubYes) && en) list.push('ClaimKit Online Flyer');

  // 2/3 - Employer Instructions & Employer Statement
  if (on(employerPaper)) {
    if (en) {
      if (elective || auto) list.push('GR-ER-CLAIM-INS-TCA');
      else if (none) list.push('GR-ER-CLAIM-INS');
      list.push('ES-GL-NW');
    } else {
      if (elective || auto) list.push('52743');
      else if (none) list.push('48275');
      list.push('48274');
    }
  }

  // 4 - Letter
  if (en) {
    if (elective || auto || none) list.push('GR-LTR-NW');
  } else if (elective) {
    if (!grief && !bene) list.push('52747');
    else if (grief) list.push('52746');
  } else if (auto) {
    if (!grief && !bene) list.push('52745');
    else if (grief) list.push('52744');
  } else if (none) {
    if (!grief && !bene) list.push('52749');
    else if (grief) list.push('52748');
  }

  // 5-1 - Claim Kit Flyer (English only)
  if (en) {
    let group = null;
    if (!grief && !bene) group = 'none';
    else if (bene && !grief) group = 'bene';
    else if (!bene && grief) group = 'grief';
    if (group) {
      const flyer = CLAIM_KIT_FLYERS[group][`${+ersOn}${+promiseOn}${+empathyOn}`];
      if (flyer) list.push(flyer);
    }
  }

  // 6 - Guide to Claim (Spanish flag only, as in the source even if English is also checked)
  if (sp && elective) list.push('52750');

  // 7 - About TCA
  if (elective) list.push(en ? 'GR-TCA-E' : '48279');
  else if (auto) list.push(en ? 'GR-TCA-A' : '48278');

  // 8 - Fraud Warnings
  list.push(en ? 'GR-CLAIM-FRAUD' : '48273');

  // 9 - EFT Banking Authorization (English only)
  if (en && eftY) list.push('DIR-DEP-EFT');

  // 9 - Claim Form
  if (en) {
    if (certNo || certYes) {
      // Death certificate "No" is evaluated first; EFT order of checks differs per branch
      let eft = null;
      if (certNo) {
        if (eftY) eft = true;
        else if (eftN) eft = false;
      } else if (eftN) eft = false;
      else if (eftY) eft = true;
      const alt = certNo ? '' : '-ALT';
      let mid = null;
      if (elective) {
        if (eft !== null) mid = eft ? 'B-EFT' : 'B';
      } else if (auto) mid = 'A';
      else if (none && eft !== null) mid = eft ? 'C-EFT' : 'C';
      if (mid) list.push(`CS-GL-FORM-${mid}${alt}-E`, `CS-GL-FORM-${mid}${alt}-NE`);
    }
  } else {
    const spClaim = {
      no: {
        elective: { yes: '73001', no: '48287' },
        auto: { yes: '48283', no: '48283' },
        none: { yes: '73003', no: '48291' },
      },
      yes: {
        elective: { yes: '74622', no: '74620' },
        auto: { yes: '74618', no: '74618' },
        none: { yes: '74626', no: '74624' },
      },
    };
    const cert = certNo ? 'no' : (certYes && 'yes');
    const tca = (elective && 'elective') || (auto && 'auto') || (none && 'none');
    if (cert && tca) {
      const eftKey = (tca === 'auto' && 'yes') || (eftY && 'yes') || (eftN && 'no');
      if (eftKey) list.push(spClaim[cert][tca][eftKey]);
    }
  }

  // 10 - Estate Resolution Services (Spanish only)
  if (sp && ersOn) list.push('48276');

  // 13 - Deliver the Promise (Spanish only)
  if (sp && promiseOn) list.push('52751');

  return (en ? PKG_URL_EN : PKG_URL_SP) + list.join(',');
}

// eslint-disable-next-line import/prefer-default-export
export {
  getFullName, days, submitFormArrayToString, generatePackageLink,
};
