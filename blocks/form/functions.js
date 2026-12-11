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
 * Lists the required answers still missing on the group life package form.
 * @name getMissingSelections Returns a message listing unanswered required groups
 * @param {*} english Language English checkbox value
 * @param {*} spanish Language Spanish checkbox value
 * @param {string} state selected state
 * @param {*} tcaAuto TCA Auto checkbox value
 * @param {*} tcaElective TCA Elective checkbox value
 * @param {*} noTca No TCA checkbox value
 * @param {*} eftYes EFT approved Yes checkbox value
 * @param {*} eftNo EFT approved No checkbox value
 * @param {*} deathCertYes Death certificate Yes checkbox value
 * @param {*} deathCertNo Death certificate No checkbox value
 * @param {*} conciergeYes Concierge Yes checkbox value
 * @param {*} conciergeNo Concierge No checkbox value
 * @param {*} metlink Employer statement MetLink checkbox value
 * @param {*} paper Employer statement Paper checkbox value
 * @param {*} file Employer statement File checkbox value
 * @param {*} onlineYes Online submission Yes checkbox value
 * @param {*} onlineNo Online submission No checkbox value
 * @return {string}
 */
function getMissingSelections(
  english,
  spanish,
  state,
  tcaAuto,
  tcaElective,
  noTca,
  eftYes,
  eftNo,
  deathCertYes,
  deathCertNo,
  conciergeYes,
  conciergeNo,
  metlink,
  paper,
  file,
  onlineYes,
  onlineNo,
) {
  const on = (v) => v === 1 || v === '1' || v === true;
  const missing = [];
  if (!on(english) && !on(spanish)) missing.push('Language');
  if (state === null || state === undefined || String(state).trim() === '') missing.push('State');
  if (!on(tcaAuto) && !on(tcaElective) && !on(noTca)) missing.push('Payment option');
  if (!on(tcaAuto) && !on(eftYes) && !on(eftNo)) missing.push('EFT approved');
  if (!on(deathCertYes) && !on(deathCertNo)) missing.push('Death certificate');
  if (!on(conciergeYes) && !on(conciergeNo)) missing.push('Concierge');
  if (!on(metlink) && !on(paper) && !on(file)) missing.push('Employer statement');
  if (!on(onlineYes) && !on(onlineNo)) missing.push('Online submission');
  return missing.length
    ? `The following required answers must be completed before the package can be created: ${missing.join(', ')}.`
    : '';
}

// eslint-disable-next-line import/prefer-default-export
export {
  getFullName, days, submitFormArrayToString, getMissingSelections,
};
