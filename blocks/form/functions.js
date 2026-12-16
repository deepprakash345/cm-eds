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

const PKG_ENGLISH_URL = 'https://metlife.quadientcloud.com/app/eFormsMultiPackage/&FormNumber=';
const PKG_SPANISH_URL = 'https://eforms.metlife.com/wcm8/assembler.jsp?oid=';

/** Online Submission OIDs (English only). */
function pkgOnlineSub(f) {
  return f.english ? ['ClaimKit Online Flyer'] : [];
}

/** Employer Instructions and Employer Statement OIDs. */
function pkgEmployer(f) {
  const out = [];
  const tca = f.tcaElective || f.tcaAuto;
  if (f.english) {
    if (tca) out.push('GR-ER-CLAIM-INS-TCA');
    else if (f.noTca) out.push('GR-ER-CLAIM-INS');
    out.push('ES-GL-NW');
  } else if (f.spanish) {
    if (tca) out.push('52743');
    else if (f.noTca) out.push('48275');
    out.push('48274');
  }
  return out;
}

/** Letter OIDs. */
function pkgLetter(f) {
  const out = [];
  if (f.english) {
    if (f.tcaElective || f.tcaAuto || f.noTca) out.push('GR-LTR-NW');
  } else if (f.spanish) {
    const noGrief = !f.griefCoun && !f.beneGriefCoun;
    if (f.tcaElective) {
      out.push(noGrief ? '52747' : null);
      if (!noGrief && f.griefCoun) out[0] = '52746';
    } else if (f.tcaAuto) {
      out.push(noGrief ? '52745' : null);
      if (!noGrief && f.griefCoun) out[0] = '52744';
    } else if (f.noTca) {
      out.push(noGrief ? '52749' : null);
      if (!noGrief && f.griefCoun) out[0] = '52748';
    }
    return out.filter((o) => o !== null);
  }
  return out;
}

/** Claim Kit Flyer names (English only), keyed by grief selection and ERS/Promise/Empathy. */
function pkgClaimKitFlyer(f) {
  if (!f.english) return [];
  const key = `${f.ers ? 1 : 0}${f.deliverPromise ? 1 : 0}${f.empathyServices ? 1 : 0}`;
  // key digits: ERS, Deliver Promise, Empathy Services
  const none = {
    '011': 'Empathy MLA Flyer 1-Empathy_DTP',
    111: 'Empathy MLA Flyer 4-Empathy_DTP_ERS',
    101: 'Empathy MLA Flyer 7-Empathy_ERS',
    '001': 'Empathy MLA Flyer 8-Empathy',
    '010': 'NO Empathy MLA Flyer 13-DTP',
    110: 'NO Empathy MLA Flyer 16-DTP_ERS',
    100: 'NO Empathy MLA Flyer 19-ERS',
  };
  const bene = {
    '011': 'Empathy MLA Flyer 10-Empathy_Beneficiary Grief_DTP',
    101: 'Empathy MLA Flyer 11 -Empathy_Beneficiary Grief_ERS',
    '001': 'Empathy MLA Flyer 12-Empathy_Beneficiary Grief',
    111: 'Empathy MLA Flyer 9-Empathy_Beneficiary Grief_DTP_ERS',
    110: 'NO Empathy MLA Flyer 20-Beneficiary Grief_DTP_ERS',
    '010': 'NO Empathy MLA Flyer 21-Beneficiary Grief_DTP',
    100: 'NO Empathy MLA Flyer 22-Beneficiary Grief_ERS',
    '000': 'NO Empathy MLA Flyer 23-Beneficiary Grief',
  };
  const grief = {
    111: 'Empathy MLA Flyer 2-Empathy_Grief_DTP_ERS',
    '011': 'Empathy MLA Flyer 3-Empathy_Grief_DTP',
    101: 'Empathy MLA Flyer 5-Empathy_Grief_ERS',
    '001': 'Empathy MLA Flyer 6-Empathy_Grief',
    110: 'NO Empathy MLA Flyer 14-Grief_DTP_ERS',
    '010': 'NO Empathy MLA Flyer 15-Grief_DTP',
    100: 'NO Empathy MLA Flyer 17-Grief_ERS',
    '000': 'NO Empathy MLA Flyer 18-Grief',
  };
  let table = null;
  if (!f.griefCoun && !f.beneGriefCoun) table = none;
  else if (f.beneGriefCoun && !f.griefCoun) table = bene;
  else if (!f.beneGriefCoun && f.griefCoun) table = grief;
  const hit = table && table[key];
  return hit ? [hit] : [];
}

/** Guide to Claim OIDs (Spanish, TCA Elective only). */
function pkgGuide(f) {
  // English branch is commented out in the source.
  return !f.english && f.spanish && f.tcaElective ? ['52750'] : [];
}

/** About TCA OIDs. */
function pkgTca(f) {
  if (f.english) {
    if (f.tcaElective) return ['GR-TCA-E'];
    if (f.tcaAuto) return ['GR-TCA-A'];
  } else if (f.spanish) {
    if (f.tcaElective) return ['48279'];
    if (f.tcaAuto) return ['48278'];
  }
  return [];
}

/** Fraud Warning OIDs. */
function pkgFraud(f) {
  if (f.english) return ['GR-CLAIM-FRAUD'];
  if (f.spanish) return ['48273'];
  return [];
}

/** Claim Form OIDs. */
function pkgClaimForm(f) {
  const out = [];
  if (f.english) {
    if (f.deathCertNo) {
      if (f.tcaElective) {
        if (f.eftYes) out.push('CS-GL-FORM-B-EFT-E', 'CS-GL-FORM-B-EFT-NE');
        else if (f.eftNo) out.push('CS-GL-FORM-B-E', 'CS-GL-FORM-B-NE');
      } else if (f.tcaAuto) {
        out.push('CS-GL-FORM-A-E', 'CS-GL-FORM-A-NE');
      } else if (f.noTca) {
        if (f.eftYes) out.push('CS-GL-FORM-C-EFT-E', 'CS-GL-FORM-C-EFT-NE');
        else if (f.eftNo) out.push('CS-GL-FORM-C-E', 'CS-GL-FORM-C-NE');
      }
    } else if (f.deathCertYes) {
      if (f.tcaElective) {
        if (f.eftNo) out.push('CS-GL-FORM-B-ALT-E', 'CS-GL-FORM-B-ALT-NE');
        else if (f.eftYes) out.push('CS-GL-FORM-B-EFT-ALT-E', 'CS-GL-FORM-B-EFT-ALT-NE');
      } else if (f.tcaAuto) {
        out.push('CS-GL-FORM-A-ALT-E', 'CS-GL-FORM-A-ALT-NE');
      } else if (f.noTca) {
        if (f.eftNo) out.push('CS-GL-FORM-C-ALT-E', 'CS-GL-FORM-C-ALT-NE');
        else if (f.eftYes) out.push('CS-GL-FORM-C-EFT-ALT-E', 'CS-GL-FORM-C-EFT-ALT-NE');
      }
    }
  } else if (f.spanish) {
    if (f.deathCertNo) {
      if (f.tcaElective) {
        if (f.eftYes) out.push('73001');
        else if (f.eftNo) out.push('48287');
      } else if (f.tcaAuto) {
        out.push('48283');
      } else if (f.noTca) {
        if (f.eftYes) out.push('73003');
        else if (f.eftNo) out.push('48291');
      }
    } else if (f.deathCertYes) {
      if (f.tcaElective) {
        if (f.eftYes) out.push('74622');
        else if (f.eftNo) out.push('74620');
      } else if (f.tcaAuto) {
        out.push('74618');
      } else if (f.noTca) {
        if (f.eftYes) out.push('74626');
        else if (f.eftNo) out.push('74624');
      }
    }
  }
  return out;
}

/** Estate Resolution Services OIDs (Spanish only; English is commented out in the source). */
function pkgErs(f) {
  return !f.english && f.spanish ? ['48276'] : [];
}

/** Deliver the Promise OIDs (Spanish only; English is commented out in the source). */
function pkgPromise(f) {
  return !f.english && f.spanish ? ['52751'] : [];
}

/**
 * Builds the claim package assembler URL for the selected language and options. Pure: returns the
 * URL, or an empty string when neither English nor Spanish is selected.
 * @name generatePackageLink Generate Package Link
 * @param {boolean} english Language is English (checked = 1)
 * @param {boolean} spanish Language is Spanish (checked = 1)
 * @param {boolean} tcaAuto Payment option is TCA Auto
 * @param {boolean} tcaElective Payment option is TCA Elective
 * @param {boolean} noTca Payment option is No TCA
 * @param {boolean} eftYes EFT is Yes
 * @param {boolean} eftNo EFT is No
 * @param {boolean} griefCoun Grief Counselling is offered
 * @param {boolean} beneGriefCoun Beneficiary Grief Counselling is offered
 * @param {boolean} ers Estate Resolution Services is offered
 * @param {boolean} deliverPromise Deliver the Promise is offered
 * @param {boolean} empathyServices Empathy Services is offered
 * @param {boolean} onlineSubYes Online Submission is Yes
 * @param {boolean} employerPaper Employer statement is Paper
 * @param {boolean} deathCertYes Death Certificate is Yes
 * @param {boolean} deathCertNo Death Certificate is No
 * @return {string} assembler URL, or empty string when no language is selected
 */
function generatePackageLink(
  english,
  spanish,
  tcaAuto,
  tcaElective,
  noTca,
  eftYes,
  eftNo,
  griefCoun,
  beneGriefCoun,
  ers,
  deliverPromise,
  empathyServices,
  onlineSubYes,
  employerPaper,
  deathCertYes,
  deathCertNo,
) {
  const f = {
    english: !!english,
    spanish: !!spanish,
    tcaAuto: !!tcaAuto,
    tcaElective: !!tcaElective,
    noTca: !!noTca,
    eftYes: !!eftYes,
    eftNo: !!eftNo,
    griefCoun: !!griefCoun,
    beneGriefCoun: !!beneGriefCoun,
    ers: !!ers,
    deliverPromise: !!deliverPromise,
    empathyServices: !!empathyServices,
    deathCertYes: !!deathCertYes,
    deathCertNo: !!deathCertNo,
  };
  if (!f.english && !f.spanish) return '';

  const groups = [];
  const add = (g) => { if (g.length >= 1) groups.push(g); };

  if (onlineSubYes) add(pkgOnlineSub(f));
  if (employerPaper) add(pkgEmployer(f));
  add(pkgLetter(f));
  add(pkgClaimKitFlyer(f));
  add(pkgGuide(f));
  add(pkgTca(f));
  add(pkgFraud(f));
  if (f.english && f.eftYes) groups.push('DIR-DEP-EFT');
  add(pkgClaimForm(f));
  if (f.ers) add(pkgErs(f));
  if (f.deliverPromise) add(pkgPromise(f));

  const oids = groups.join(',');
  return (f.english ? PKG_ENGLISH_URL : PKG_SPANISH_URL) + oids;
}

// eslint-disable-next-line import/prefer-default-export
export {
  getFullName, days, submitFormArrayToString, generatePackageLink,
};
