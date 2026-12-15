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

/**
 * Checkbox helper: true when the value is 1, '1' or true.
 * @param {*} v
 * @returns {boolean}
 */
function isSel(v) {
  return v === 1 || v === '1' || v === true;
}

/** Online Submission OIDs (English only). */
function generateOnlineSubOID(c) {
  if (c.english) return ['ClaimKit Online Flyer'];
  return [];
}

/** Employer Instructions and Employer Statement OIDs. */
function generateEmployerOID(c) {
  const eng = [];
  const sp = [];
  if (c.english) {
    if (c.tcaElective || c.tcaAuto) {
      eng.push('GR-ER-CLAIM-INS-TCA');
    } else if (c.noTca) {
      eng.push('GR-ER-CLAIM-INS');
    }
    eng.push('ES-GL-NW');
    return eng;
  }
  if (c.spanish) {
    if (c.tcaElective || c.tcaAuto) {
      sp.push('52743');
    } else if (c.noTca) {
      sp.push('48275');
    }
    sp.push('48274');
    return sp;
  }
  return [];
}

/** Letter OIDs. */
function generateLetterOID(c) {
  const eng = [];
  const sp = [];
  const noGrief = !c.griefCoun && !c.beneGriefCoun;
  if (c.english) {
    if (c.tcaElective || c.tcaAuto || c.noTca) eng.push('GR-LTR-NW');
    return eng;
  }
  if (c.spanish) {
    if (c.tcaElective) {
      if (noGrief) sp.push('52747');
      else if (c.griefCoun) sp.push('52746');
    } else if (c.tcaAuto) {
      if (noGrief) sp.push('52745');
      else if (c.griefCoun) sp.push('52744');
    } else if (c.noTca) {
      if (noGrief) sp.push('52749');
      else if (c.griefCoun) sp.push('52748');
    }
    return sp;
  }
  return [];
}

/** Claim Kit Flyer form names (English only). Key is ERS, Promise, Empathy as 0/1. */
function generateClaimKitFlyerURLS(c) {
  const eng = [];
  if (!c.english) return eng;
  const key = `${c.estateResolution ? 1 : 0}${c.deliveringPromise ? 1 : 0}${c.empathyServices ? 1 : 0}`;
  let table = null;
  if (!c.griefCoun && !c.beneGriefCoun) {
    table = {
      '011': 'Empathy MLA Flyer 1-Empathy_DTP',
      111: 'Empathy MLA Flyer 4-Empathy_DTP_ERS',
      101: 'Empathy MLA Flyer 7-Empathy_ERS',
      '001': 'Empathy MLA Flyer 8-Empathy',
      '010': 'NO Empathy MLA Flyer 13-DTP',
      110: 'NO Empathy MLA Flyer 16-DTP_ERS',
      100: 'NO Empathy MLA Flyer 19-ERS',
    };
  } else if (c.beneGriefCoun && !c.griefCoun) {
    table = {
      '011': 'Empathy MLA Flyer 10-Empathy_Beneficiary Grief_DTP',
      101: 'Empathy MLA Flyer 11 -Empathy_Beneficiary Grief_ERS',
      '001': 'Empathy MLA Flyer 12-Empathy_Beneficiary Grief',
      111: 'Empathy MLA Flyer 9-Empathy_Beneficiary Grief_DTP_ERS',
      110: 'NO Empathy MLA Flyer 20-Beneficiary Grief_DTP_ERS',
      '010': 'NO Empathy MLA Flyer 21-Beneficiary Grief_DTP',
      100: 'NO Empathy MLA Flyer 22-Beneficiary Grief_ERS',
      '000': 'NO Empathy MLA Flyer 23-Beneficiary Grief',
    };
  } else if (c.griefCoun && !c.beneGriefCoun) {
    table = {
      111: 'Empathy MLA Flyer 2-Empathy_Grief_DTP_ERS',
      '011': 'Empathy MLA Flyer 3-Empathy_Grief_DTP',
      101: 'Empathy MLA Flyer 5-Empathy_Grief_ERS',
      '001': 'Empathy MLA Flyer 6-Empathy_Grief',
      110: 'NO Empathy MLA Flyer 14-Grief_DTP_ERS',
      '010': 'NO Empathy MLA Flyer 15-Grief_DTP',
      100: 'NO Empathy MLA Flyer 17-Grief_ERS',
      '000': 'NO Empathy MLA Flyer 18-Grief',
    };
  }
  if (table && table[key]) eng.push(table[key]);
  return eng;
}

/** Guide to Claim OIDs (Spanish TCA Elective only). */
function generateGuideOID(c) {
  const sp = [];
  if (c.spanish && c.tcaElective) sp.push('52750');
  return sp;
}

/** About TCA OIDs. */
function generateTCAOID(c) {
  const eng = [];
  const sp = [];
  if (c.english) {
    if (c.tcaElective) eng.push('GR-TCA-E');
    else if (c.tcaAuto) eng.push('GR-TCA-A');
    return eng;
  }
  if (c.spanish) {
    if (c.tcaElective) sp.push('48279');
    else if (c.tcaAuto) sp.push('48278');
    return sp;
  }
  return [];
}

/** Fraud Warnings OIDs. */
function generateFWOID(c) {
  if (c.english) return ['GR-CLAIM-FRAUD'];
  if (c.spanish) return ['48273'];
  return [];
}

/** Claim Form OIDs (death certificate, TCA and EFT dependent). */
function generateClaimFormOID(c) {
  const eng = [];
  const sp = [];
  if (c.english) {
    if (c.deathCertNo) {
      if (c.tcaElective) {
        if (c.eftYes) eng.push('CS-GL-FORM-B-EFT-E', 'CS-GL-FORM-B-EFT-NE');
        else if (c.eftNo) eng.push('CS-GL-FORM-B-E', 'CS-GL-FORM-B-NE');
      } else if (c.tcaAuto) {
        eng.push('CS-GL-FORM-A-E', 'CS-GL-FORM-A-NE');
      } else if (c.noTca) {
        if (c.eftYes) eng.push('CS-GL-FORM-C-EFT-E', 'CS-GL-FORM-C-EFT-NE');
        else if (c.eftNo) eng.push('CS-GL-FORM-C-E', 'CS-GL-FORM-C-NE');
      }
    } else if (c.deathCertYes) {
      if (c.tcaElective) {
        if (c.eftNo) eng.push('CS-GL-FORM-B-ALT-E', 'CS-GL-FORM-B-ALT-NE');
        else if (c.eftYes) eng.push('CS-GL-FORM-B-EFT-ALT-E', 'CS-GL-FORM-B-EFT-ALT-NE');
      } else if (c.tcaAuto) {
        eng.push('CS-GL-FORM-A-ALT-E', 'CS-GL-FORM-A-ALT-NE');
      } else if (c.noTca) {
        if (c.eftNo) eng.push('CS-GL-FORM-C-ALT-E', 'CS-GL-FORM-C-ALT-NE');
        else if (c.eftYes) eng.push('CS-GL-FORM-C-EFT-ALT-E', 'CS-GL-FORM-C-EFT-ALT-NE');
      }
    }
    return eng;
  }
  if (c.spanish) {
    if (c.deathCertNo) {
      if (c.tcaElective) {
        if (c.eftYes) sp.push('73001');
        else if (c.eftNo) sp.push('48287');
      } else if (c.tcaAuto) {
        sp.push('48283');
      } else if (c.noTca) {
        if (c.eftYes) sp.push('73003');
        else if (c.eftNo) sp.push('48291');
      }
    } else if (c.deathCertYes) {
      if (c.tcaElective) {
        if (c.eftYes) sp.push('74622');
        else if (c.eftNo) sp.push('74620');
      } else if (c.tcaAuto) {
        sp.push('74618');
      } else if (c.noTca) {
        if (c.eftYes) sp.push('74626');
        else if (c.eftNo) sp.push('74624');
      }
    }
    return sp;
  }
  return [];
}

/** Estate Resolution Services OIDs (Spanish only). */
function generateERSOID(c) {
  return c.spanish ? ['48276'] : [];
}

/** Deliver the Promise OIDs (Spanish only). */
function generatePromiseOID(c) {
  return c.spanish ? ['52751'] : [];
}

/**
 * Builds the claim package assembler URL (English: Quadient, Spanish: eforms assembler).
 * Checkbox values are selected when 1, '1' or true. Returns the URL; it does not open it.
 * @param {*} english Language English checkbox
 * @param {*} spanish Language Spanish checkbox
 * @param {*} tcaAuto TCA Auto checkbox
 * @param {*} tcaElective TCA Elective checkbox
 * @param {*} noTca No TCA checkbox
 * @param {*} eftYes EFT Yes checkbox
 * @param {*} onlineSubYes Online submission Yes checkbox
 * @param {*} employerPaper Employer statement Paper checkbox
 * @param {*} griefCoun Grief Counselling MLA checkbox
 * @param {*} beneGriefCoun Beneficiary Grief Counselling MLA checkbox
 * @param {*} empathyServices Empathy Services MLA checkbox
 * @param {*} estateResolution Estate Resolution Services MLA checkbox
 * @param {*} deliveringPromise Deliver the Promise MLA checkbox
 * @param {*} eftNo EFT No checkbox
 * @param {*} deathCertYes Death Certificate Yes checkbox
 * @param {*} deathCertNo Death Certificate No checkbox
 * @returns {string} the assembler URL, or an empty string when no language is selected
 */
function generatePackageLink(
  english,
  spanish,
  tcaAuto,
  tcaElective,
  noTca,
  eftYes,
  onlineSubYes,
  employerPaper,
  griefCoun,
  beneGriefCoun,
  empathyServices,
  estateResolution,
  deliveringPromise,
  eftNo,
  deathCertYes,
  deathCertNo,
) {
  const c = {
    english: isSel(english),
    spanish: isSel(spanish),
    tcaAuto: isSel(tcaAuto),
    tcaElective: isSel(tcaElective),
    noTca: isSel(noTca),
    eftYes: isSel(eftYes),
    eftNo: isSel(eftNo),
    griefCoun: isSel(griefCoun),
    beneGriefCoun: isSel(beneGriefCoun),
    empathyServices: isSel(empathyServices),
    estateResolution: isSel(estateResolution),
    deliveringPromise: isSel(deliveringPromise),
    deathCertYes: isSel(deathCertYes),
    deathCertNo: isSel(deathCertNo),
  };
  const bankAuth = 'DIR-DEP-EFT';
  const part1 = 'https://metlife.quadientcloud.com/app/eFormsMultiPackage/&FormNumber=';
  const partSp = 'https://eforms.metlife.com/wcm8/assembler.jsp?oid=';
  const oids = [];
  const add = (arr) => { if (arr && arr.length >= 1) oids.push(...arr); };

  if (isSel(onlineSubYes)) add(generateOnlineSubOID(c));
  if (isSel(employerPaper)) add(generateEmployerOID(c));
  add(generateLetterOID(c));
  add(generateClaimKitFlyerURLS(c));
  add(generateGuideOID(c));
  add(generateTCAOID(c));
  add(generateFWOID(c));
  if (c.english && c.eftYes) oids.push(bankAuth);
  add(generateClaimFormOID(c));
  if (c.estateResolution) add(generateERSOID(c));
  if (c.deliveringPromise) add(generatePromiseOID(c));

  if (c.english) return part1 + oids.join(',');
  if (c.spanish) return partSp + oids.join(',');
  return '';
}

// eslint-disable-next-line import/prefer-default-export
export {
  getFullName, days, submitFormArrayToString, generatePackageLink,
};
