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
 * Builds the Group Life claim package assembler link from the language, payment, EFT, employer, online and MLA choices.
 * Returns the English (Quadient) link when English is selected, the Spanish link when Spanish is selected, and an empty string when neither is selected.
 * @param {number} deathCertNo - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} deathCertYes - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} eftNo - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} eftYes - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} employerPaper - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} english - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} spanish - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} beneGriefCoun - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} deliverPromise - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} ers - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} empathy - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} griefCoun - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} onlineYes - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} noTca - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} tcaAuto - 1 when the checkbox is selected, otherwise 0 or empty
 * @param {number} tcaElective - 1 when the checkbox is selected, otherwise 0 or empty
 * @returns {string} the package link
 */
function generateGroupLifePackageLink(deathCertNo, deathCertYes, eftNo, eftYes, employerPaper, english, spanish, beneGriefCoun, deliverPromise, ers, empathy, griefCoun, onlineYes, noTca, tcaAuto, tcaElective) {
  const on = (v) => (v === 1 || v === '1' || v === true ? 1 : 0);
  const f = {
    deathCertNo: on(deathCertNo),
    deathCertYes: on(deathCertYes),
    eftNo: on(eftNo),
    eftYes: on(eftYes),
    employerPaper: on(employerPaper),
    english: on(english),
    spanish: on(spanish),
    beneGriefCoun: on(beneGriefCoun),
    deliverPromise: on(deliverPromise),
    ers: on(ers),
    empathy: on(empathy),
    griefCoun: on(griefCoun),
    onlineYes: on(onlineYes),
    noTca: on(noTca),
    tcaAuto: on(tcaAuto),
    tcaElective: on(tcaElective),
  };
  function buildLink(){
    if (!f.english && !f.spanish) return '';
  	var onlineSub = [];
  	var employer = [];
  	var emp_stmt = [];
  	var letter = []; 
  	var guide_claim = [];
  	var about_tca = [];
  	var fw = [] ;
  	var bank_auth = "DIR-DEP-EFT";				
  	var claim_form = [];
  	var ers = [] ;
  	var promise = []; 	
  	var mainArr = [];
  	var part1 = "https://metlife.quadientcloud.com/app/eFormsMultiPackage/&FormNumber=";		
  	var part2 = "";
  	var asmblrlink = "";
  	var part_sp = "https://eforms.metlife.com/wcm8/assembler.jsp?oid=";		 
  	if(f.onlineYes == 1){
  		onlineSub = generateOnlineSubOID();
  		if(onlineSub.length >= 1 ){
  			mainArr.push(onlineSub);
  		}
  	}
  	if(f.employerPaper == 1){
  		employer = generateEmployerOID();
  		if(employer.length >= 1 ){					
  			mainArr.push(employer);
  		}
  	}
  	letter = generateLetterOID();
  	if(letter.length >= 1 ){
  		mainArr.push(letter);
  	}
  	var claim_kit_flyer = generateClaimKitFlyerURLS();
  	if(claim_kit_flyer.length >= 1 ){
  	mainArr.push(claim_kit_flyer);						
  	}	
  	guide_claim = generateGuideOID();
  	if(guide_claim.length >= 1 ){
  		mainArr.push(guide_claim);
  	}
  	about_tca = generateTCAOID();
  	if(about_tca.length >= 1 ){
  		mainArr.push(about_tca);
  	}
  	fw = generateFWOID();
  	if(fw.length >= 1 ){
  		mainArr.push(fw);
  	}
  	if(f.english == 1 && f.eftYes == 1){							
  		mainArr.push(bank_auth);													
  	}
  	claim_form = generateClaimFormOID();
  	if(claim_form.length >= 1 ){
  		mainArr.push(claim_form);
  	}
  	if(f.ers == 1){
  		ers= generateERSOID();
  		if(ers.length >= 1 ){
  			mainArr.push(ers);
  		}	
  	}	
  	if(f.deliverPromise == 1){
  		promise = generatePromiseOID();
  		if(promise.length >= 1 ){
  			mainArr.push(promise);
  		}
  	}
  		if(f.english == 1){
  	    if(mainArr.length == 1)
  		   part2 = mainArr[0];
  	     else if(mainArr.length > 1)
  		   part2 = mainArr.join(",");
  	asmblrlink = part1 + part2;		
   }
   	 else if(f.spanish == 1){
            if(mainArr.length == 1)
  		   part2 = mainArr[0];
  	     else if(mainArr.length > 1)
  		   part2 = mainArr.join(",");
  	    asmblrlink = part_sp + part2;
   }
    return asmblrlink;
  }
  
  function generateOnlineSubOID(){
  	var sp_form = [];
  	var eng_form = [];
  	if(f.english == 1){
  		eng_form.push("ClaimKit Online Flyer");                
  		return eng_form;
  	}
  	else if(f.spanish == 1){ 		
  		return sp_form;
  	}
  }
  function generateEmployerOID(){
  	var sp_form = [];
  	var eng_form = [];
  	if(f.english == 1){
  		if(f.tcaElective == 1 || 
  		   f.tcaAuto == 1 ){
  			eng_form.push("GR-ER-CLAIM-INS-TCA");                     
  		}
  		else if(f.noTca == 1){ 
  			eng_form.push("GR-ER-CLAIM-INS");	                     
  		}		
  		eng_form.push("ES-GL-NW");			
  		return eng_form;
  	}
  	else if(f.spanish == 1){ 		
  		if(f.tcaElective == 1 || 
  		   f.tcaAuto == 1 ){
  			 sp_form.push("52743");
  		}
  		else if(f.noTca == 1){ 
  			 sp_form.push("48275");	
  		}		
  		sp_form.push("48274");				
  		return sp_form;
  	}
  }
  function generateLetterOID(){
  	var sp_letter = [];
  	var eng_letter = [];
  	if(f.english == 1){
          if (
          f.tcaElective == 1 ||
          f.tcaAuto == 1 ||
          f.noTca == 1
          ) {
          eng_letter.push("GR-LTR-NW");
        }return eng_letter;
  	}
  	else if(f.spanish == 1){ 		
  		if(f.tcaElective == 1){
  			if(f.griefCoun == 0 && f.beneGriefCoun == 0){	
  			   	sp_letter.push("52747");
  			}
  			else{
  				if(f.griefCoun == 1)		
  					sp_letter.push("52746");
  			}		
  		}
  		else if(f.tcaAuto == 1){ 
  			if(f.griefCoun == 0 && f.beneGriefCoun == 0){	
  			    sp_letter.push("52745");
  			}
  			else{
  				if(f.griefCoun == 1)		
  					sp_letter.push("52744");
  			}
  		}
  		else if(f.noTca == 1){ 
  			if(f.griefCoun == 0 && f.beneGriefCoun == 0){	
  			    sp_letter.push("52749");
  			}
  			else{
  				if(f.griefCoun == 1)		
  					sp_letter.push("52748");	
  			}
  		}
  		return sp_letter;
  	}
  }
  function generateClaimKitFlyerURLS(){
       var eng_form = [];
       if (f.english == 1)
  {
      if (f.griefCoun == 0 &&
          f.beneGriefCoun == 0)
      {
          if (f.ers == 0 &&
              f.deliverPromise == 1 &&
              f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 1-Empathy_DTP");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 4-Empathy_DTP_ERS");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 7-Empathy_ERS");
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 8-Empathy");
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 13-DTP");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 16-DTP_ERS");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 19-ERS");
          }
      }
      else if (f.beneGriefCoun == 1 &&
               f.griefCoun == 0)
      {
          if (f.ers == 0 &&
              f.deliverPromise == 1 &&
              f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 10-Empathy_Beneficiary Grief_DTP");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 11 -Empathy_Beneficiary Grief_ERS");
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 12-Empathy_Beneficiary Grief");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 9-Empathy_Beneficiary Grief_DTP_ERS");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 20-Beneficiary Grief_DTP_ERS");
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 21-Beneficiary Grief_DTP");
          }
                  else if (f.ers == 1 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 22-Beneficiary Grief_ERS");
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 23-Beneficiary Grief");
          }
      }
      else if (f.beneGriefCoun == 0 &&
               f.griefCoun == 1)
      {
          if (f.ers == 1 &&
              f.deliverPromise == 1 &&
              f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 2-Empathy_Grief_DTP_ERS");
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 3-Empathy_Grief_DTP");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 5-Empathy_Grief_ERS");
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 1)
          {
              eng_form.push("Empathy MLA Flyer 6-Empathy_Grief");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 14-Grief_DTP_ERS");
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 1 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 15-Grief_DTP");
          }
          else if (f.ers == 1 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 17-Grief_ERS"); 
          }
          else if (f.ers == 0 &&
                   f.deliverPromise == 0 &&
                   f.empathy == 0)
          {
              eng_form.push("NO Empathy MLA Flyer 18-Grief");
          }
      }
  }
  return eng_form;
  }
  function generateGuideOID(){
  	var sp_form = [];
  	if(f.spanish == 1){ 		
  		if(f.tcaElective == 1 ){
  			sp_form.push("52750");
  		}
  	}
  return sp_form;
  }
  function generateTCAOID(){
  	var sp_form = [];
  	var eng_form = [];
  	if(f.english == 1){
  		if(f.tcaElective == 1 ){
  			eng_form.push("GR-TCA-E");                                           
  		}
  		else if (f.tcaAuto == 1){
  			eng_form.push("GR-TCA-A");		                                     
  		}
  		return eng_form;
  	}
  	else if(f.spanish == 1){ 		
  		if(f.tcaElective == 1 ){
  			sp_form.push("48279");
  		}
  		else if (f.tcaAuto == 1){
  			sp_form.push("48278");
  		}
  		return sp_form;
  	}
  }
  function generateFWOID(){
  	var sp_form = [];
  	var eng_form = [];
  	if(f.english == 1){
  		eng_form.push("GR-CLAIM-FRAUD");                                              
  		return eng_form;
  	}
  	else if(f.spanish == 1){ 		
  		sp_form.push("48273");
  		return sp_form;
  	}
  }
  function generateClaimFormOID(){
  	var eng_claim = [];
  	var sp_claim = [];
  	if(f.english == 1){
  		if(f.deathCertNo == 1){									
  			if(f.tcaElective == 1){
  				if(f.eftYes == 1){							
  					eng_claim.push("CS-GL-FORM-B-EFT-E");
  					eng_claim.push("CS-GL-FORM-B-EFT-NE");
  				}
  				else if(f.eftNo == 1){
  					eng_claim.push("CS-GL-FORM-B-E");													
  					eng_claim.push("CS-GL-FORM-B-NE");			
  				}
  			}
  			else if(f.tcaAuto == 1){ 
  				eng_claim.push("CS-GL-FORM-A-E");
  				eng_claim.push("CS-GL-FORM-A-NE");
  			}
  			else if(f.noTca == 1){ 
  				if(f.eftYes == 1){							
  					eng_claim.push("CS-GL-FORM-C-EFT-E");
  					eng_claim.push("CS-GL-FORM-C-EFT-NE");
  				}
  				else if(f.eftNo == 1){
  					eng_claim.push("CS-GL-FORM-C-E");
  					eng_claim.push("CS-GL-FORM-C-NE");													
  				}
  			}
  		}
  		else if(f.deathCertYes == 1){						
  			if(f.tcaElective == 1){
  				if(f.eftNo == 1){
  					eng_claim.push("CS-GL-FORM-B-ALT-E");
  					eng_claim.push("CS-GL-FORM-B-ALT-NE");
  				}
  				else if(f.eftYes == 1){							
  					eng_claim.push("CS-GL-FORM-B-EFT-ALT-E");
  					eng_claim.push("CS-GL-FORM-B-EFT-ALT-NE");
  				}
  			}
  			else if(f.tcaAuto == 1){ 
  				eng_claim.push("CS-GL-FORM-A-ALT-E");
  				eng_claim.push("CS-GL-FORM-A-ALT-NE");
  			}
  			else if(f.noTca == 1){ 
  				if(f.eftNo == 1){
  					eng_claim.push("CS-GL-FORM-C-ALT-E");
  					eng_claim.push("CS-GL-FORM-C-ALT-NE");
  				}
  				else if(f.eftYes == 1){							
  					eng_claim.push("CS-GL-FORM-C-EFT-ALT-E");
  					eng_claim.push("CS-GL-FORM-C-EFT-ALT-NE");
  				}					
  			}		
  		}
  		return eng_claim;
  	}
  	else if(f.spanish == 1){ 		
  		if(f.deathCertNo == 1){								
  			if(f.tcaElective == 1){
  				if(f.eftYes == 1){							
  					sp_claim.push("73001");
  				}
  				else if(f.eftNo == 1)						
  					sp_claim.push("48287");							
  			}
  			else if(f.tcaAuto == 1){ 
  				sp_claim.push("48283");
  			}
  			else if(f.noTca == 1){ 
  				if(f.eftYes == 1){							
  					sp_claim.push("73003");
  				}
  				else if(f.eftNo == 1)						
  					sp_claim.push("48291");
  			}	
  		}
  		else if(f.deathCertYes == 1){
  			if(f.tcaElective == 1){
  				if(f.eftYes == 1){							
  					sp_claim.push("74622");
  				}
  				else if(f.eftNo == 1)										
  					sp_claim.push("74620");	
  			}
  			else if(f.tcaAuto == 1){ 
  				sp_claim.push("74618");
  			}
  			else if(f.noTca == 1){ 
  				if(f.eftYes == 1){							
  					sp_claim.push("74626");
  				}
  				else if(f.eftNo == 1)				
  					sp_claim.push("74624");
  			}				
  		}		
  		return sp_claim;
  	}
  }
  function generateERSOID(){
  	var sp_form = [];
  	if(f.spanish == 1){ 				
  		sp_form.push("48276");
  	}
  return sp_form;
  }
    function generatePromiseOID(){
  	var sp_form = [];
  	 if(f.spanish == 1){ 				
  		sp_form.push("52751");
  	}
     return sp_form;
  }
  
  return buildLink();
}

// eslint-disable-next-line import/prefer-default-export
export {
  getFullName, days, submitFormArrayToString, generateGroupLifePackageLink,
};
