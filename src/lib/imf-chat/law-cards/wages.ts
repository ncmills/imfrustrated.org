// IFDO law cards: final wages (fired or quit), one per state. Same rules as deposit.ts: every quote is
// matched word for word against the state's official statute page before it lands here.
// Research and verify scripts: docs/superpowers/research/wages/.
import type { DepositCard } from "./deposit";

export const WAGE_CARDS: Record<string, DepositCard> = {
  "AZ": {
    "state": "AZ",
    "status": "OK",
    "cite": "A.R.S. § 23-353(A), (B)",
    "official_url": "https://www.azleg.gov/ars/23/00353.htm",
    "deadline_days": null,
    "deadline_quote": "When an employee is discharged from the service of an employer, he shall be paid wages due him within seven working days or the end of the next regular pay period, whichever is sooner. ... When an employee quits the service of an employer he shall be paid in the usual manner all wages due him no later than the regular payday for the pay period during which the termination occurred.",
    "penalty_cite": "A.R.S. § 23-355(A)",
    "penalty_url": "https://www.azleg.gov/ars/23/00355.htm",
    "penalty_quote": "Except as provided in subsection B of this section, if an employer, in violation of this chapter, fails to pay wages due any employee, the employee may recover in a civil action against an employer or former employer an amount that is treble the amount of the unpaid wages.",
    "verified_at": "2026-12-14"
  },
  "CA": {
    "state": "CA",
    "status": "OK",
    "cite": "Cal. Lab. Code §§ 201–202",
    "official_url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=201",
    "deadline_days": null,
    "deadline_quote": "If an employer discharges an employee, the wages earned and unpaid at the time of discharge are due and payable immediately. ... If an employee not having a written contract for a definite period quits his or her employment, his or her wages shall become due and payable not later than 72 hours thereafter, unless the employee has given 72 hours previous notice of his or her intention to quit, in which case the employee is entitled to his or her wages at the time of quitting.",
    "penalty_cite": "Cal. Lab. Code § 203",
    "penalty_url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=203",
    "penalty_quote": "If an employer willfully fails to pay, without abatement or reduction, in accordance with Sections 201, 201.3, 201.5, 201.6, 201.8, 201.9, 202, and 205.5, any wages of an employee who is discharged or who quits, the wages of the employee shall continue as a penalty from the due date thereof at the same rate until paid or until an action therefor is commenced; but the wages shall not continue for more than 30 days.",
    "verified_at": "2026-12-14",
    "extra_urls": [
      {
        "label": "Cal. Lab. Code § 202",
        "url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=202"
      }
    ]
  },
  "CT": {
    "state": "CT",
    "status": "OK",
    "cite": "Conn. Gen. Stat. § 31-71c(a), (b)",
    "official_url": "https://cga.ct.gov/2025/pub/chap_558.htm",
    "deadline_days": null,
    "deadline_quote": "Whenever an employer discharges an employee, the employer shall pay the employee's wages in full not later than the business day next succeeding the date of such discharge. ... Whenever an employee voluntarily terminates his employment, the employer shall pay the employee's wages in full not later than the next regular pay day, as designated under section 31-71b, either through the regular payment channels or by mail.",
    "penalty_cite": "Conn. Gen. Stat. § 31-72",
    "penalty_url": "https://cga.ct.gov/2025/pub/chap_558.htm",
    "penalty_quote": "When any employer fails to pay an employee wages in accordance with the provisions of sections 31-71a to 31-71i, inclusive, ... such employee or labor organization shall recover, in a civil action, (1) twice the full amount of such wages, with costs and such reasonable attorney's fees as may be allowed by the court, or (2) if the employer establishes that the employer had a good faith belief that the underpayment of wages was in compliance with law, the full amount of such wages or compensation, with costs and such reasonable attorney's fees as may be allowed by the court.",
    "verified_at": "2026-12-14"
  },
  "DC": {
    "state": "DC",
    "status": "OK",
    "cite": "D.C. Code § 32-1303",
    "official_url": "https://code.dccouncil.gov/us/dc/council/code/sections/32-1303",
    "deadline_days": null,
    "deadline_quote": "Unless otherwise specified in a collective agreement between an employer and a bona fide union representing his employees: (1) Whenever an employer discharges an employee, the employer shall pay the employee’s wages earned not later than the working day following such discharge; provided, however, that in the instance of an employee who is responsible for monies belonging to the employer, the employer shall be allowed a period of 4 days from the date of discharge or resignation for the determination of the accuracy of the employee’s accounts, at the end of which time all wages earned by the employee shall be paid. ... (2) Whenever an employee (not having a written contract of employment for a period in excess of 30 days) quits or resigns, the employer shall pay the employee’s wages due upon the next regular payday or within 7 days from the date of quitting or resigning, whichever is earlier.",
    "penalty_cite": "D.C. Code § 32-1303(4)",
    "penalty_url": "https://code.dccouncil.gov/us/dc/council/code/sections/32-1303",
    "penalty_quote": "(4) If an employer fails to pay an employee wages earned as required under paragraphs (1), (2), and (3) of this section, such employer shall pay, or be additionally liable to, the employee, as liquidated damages, 10 per centum of the unpaid wages for each working day during which such failure shall continue after the day upon which payment is hereunder required, or an amount equal to treble the unpaid wages, whichever is smaller.",
    "verified_at": "2026-12-14"
  },
  "DE": {
    "state": "DE",
    "status": "OK",
    "cite": "19 Del. C. § 1103",
    "official_url": "https://delcode.delaware.gov/title19/c011/index.html",
    "deadline_days": null,
    "deadline_quote": "(a) (1) Whenever an employee quits, resigns, is discharged, suspended, or laid off, the wages earned by the employee become due and payable by the employer on the later of the following: a. The next date the wages would be paid through the last day worked under the employer’s regular pay cycle as if the employment had not stopped. b. Three business days after the last day worked. ... (c) An employer who is unable to prepare the payroll due to a labor dispute, power failure, blizzard, or like weather catastrophe, epidemic, fire, or explosion is not in violation of this chapter.",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-14"
  },
  "HI": {
    "state": "HI",
    "status": "OK",
    "cite": "HRS § 388-3",
    "official_url": "https://data.capitol.hawaii.gov/hrscurrent/Vol07_Ch0346-0398/HRS0388/HRS_0388-0003.htm",
    "deadline_days": null,
    "deadline_quote": "(a) Whenever an employer discharges an employee either with or without cause, the employer shall pay the employee's wages in full at the time of discharge or if the discharge occurs at a time and under conditions which prevent an employer from making immediate payment, then not later than the working day following discharge. ... (b) Whenever an employee quits or resigns, the employer shall pay the employee's wages in full no later than the next regular payday, as provided under section 388-2, either through the regular pay channels or by mail if requested by the employee, except that if the employee gives at least one pay period's notice of intention to quit, the employer shall pay all wages earned by the employee at the time of quitting.",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-14"
  },
  "IA": {
    "state": "IA",
    "status": "OK",
    "cite": "Iowa Code § 91A.4",
    "official_url": "https://www.legis.iowa.gov/docs/code/2026/91A.html",
    "deadline_days": null,
    "deadline_quote": "When the employment of an employee is suspended or terminated, the employer shall pay all wages earned, less any lawful deductions specified in section 91A.5 by the employee up to the time of the suspension or termination not later than the next regular payday for the pay period in which the wages were earned as provided in section 91A.3. However, if any of these wages are the difference between a credit paid against wages determined on a commission basis and the wages actually earned on a commission basis, the employer shall pay the difference not more than thirty days after the date of suspension or termination.",
    "penalty_cite": "Iowa Code § 91A.8; § 91A.2(6)",
    "penalty_url": "https://www.legis.iowa.gov/docs/code/2026/91A.html",
    "penalty_quote": "When it has been shown that an employer has intentionally failed to pay an employee wages or reimburse expenses pursuant to section 91A.3, whether as the result of a wage dispute or otherwise, the employer shall be liable to the employee for any wages or expenses that are so intentionally failed to be paid or reimbursed, plus liquidated damages, court costs and any attorney’s fees incurred in recovering the unpaid wages and determined to have been usual and necessary. ... 6. “Liquidated damages” means the sum of five percent multiplied by the amount of any wages that were not paid or of any authorized expenses that were not reimbursed on a regular payday or on another day pursuant to section 91A.3 multiplied by the total number of days, excluding Sundays, legal holidays, and the first seven days after the regular payday on which wages were not paid or expenses were not reimbursed. However, such sum shall not exceed the amount of the unpaid wages and shall not accumulate when an employer is subject to a petition filed in bankruptcy.",
    "verified_at": "2026-12-14"
  },
  "ID": {
    "state": "ID",
    "status": "OK",
    "cite": "Idaho Code § 45-606",
    "official_url": "https://legislature.idaho.gov/statutesrules/idstat/Title45/T45CH6/SECT45-606",
    "deadline_days": null,
    "deadline_quote": "(1) Upon layoff, or upon termination of employment by either the employer or employee, the employer shall pay or make available at the usual place of payment all wages then due the employee by the earlier of the next regularly scheduled payday or within ten (10) days of such layoff or termination, weekends and holidays excluded. However, if the employee makes written request upon the employer for earlier payment of wages, all wages then due the employee shall be paid within forty-eight (48) hours of the receipt of such request, weekends and holidays excluded. ... (3) The director may, upon application showing good and sufficient reasons, grant an employer a temporary extension to any time limitation provided in this section.",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-14"
  },
  "KS": {
    "state": "KS",
    "status": "OK",
    "cite": "K.S.A. 44-315(a)",
    "official_url": "https://ksrevisor.gov/statutes/chapters/ch44/044_003_0015.html",
    "deadline_days": null,
    "deadline_quote": "(a) Whenever an employer discharges an employee or whenever an employee quits or resigns, the employer shall pay the employee's earned wages not later than the next regular payday upon which he or she would have been paid if still employed as provided under K.S.A. 44-314 either through the regular pay channels or by mail postmarked within the deadlines herein specified if requested by the employee.",
    "penalty_cite": "K.S.A. 44-315(b)",
    "penalty_url": "https://ksrevisor.gov/statutes/chapters/ch44/044_003_0015.html",
    "penalty_quote": "(b) If an employer willfully fails to pay an employee wages as required by K.S.A. 44-314, and amendments thereto, or as required under subsection (a) of this section, such employer shall be liable to the employee for the wages due and also shall be liable to the employee for a penalty in the fixed amount of 1% of the unpaid wages for each day, except Sunday and legal holidays, upon which such failure continues after the eighth day after the day upon which payment is required or in an amount equal to 100% of the unpaid wages, whichever is less.",
    "verified_at": "2026-12-14"
  },
  "KY": {
    "state": "KY",
    "status": "OK",
    "cite": "KRS 337.055",
    "official_url": "https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=32050",
    "deadline_days": null,
    "deadline_quote": "Any employee who leaves or is discharged from his employment shall be paid in full all wages or salary earned by him; not later than the next normal pay period following the date of dismissal or voluntary leaving or fourteen (14) days following such date of dismissal or voluntary leaving whichever last occurs. Any employee who is absent at the time fixed for payment by an employer, or who, for any other reason, is not paid at that time, shall be paid thereafter at any time or upon fourteen (14) days' demand. No employer shall, by any means, secure exemption from this section.",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-14"
  },
  "LA": {
    "state": "LA",
    "status": "OK",
    "cite": "La. R.S. 23:631(A)(1)",
    "official_url": "https://www.legis.la.gov/legis/Law.aspx?d=83945&p=y",
    "deadline_days": null,
    "deadline_quote": "A.(1)(a) Upon the discharge of any laborer or other employee of any kind whatever, it shall be the duty of the person employing such laborer or other employee to pay the amount then due under the terms of employment, whether the employment is by the hour, day, week, or month, on or before the next regular payday or no later than fifteen days following the date of discharge, whichever occurs first. (b) Upon the resignation of any laborer or other employee of any kind whatever, it shall be the duty of the person employing such laborer or other employee to pay the amount then due under the terms of employment, whether the employment is by the hour, day, week, or month, on or before the next regular payday for the pay cycle during which the employee was working at the time of separation or no later than fifteen days following the date of resignation, whichever occurs first. ... (3) The provisions of this Subsection shall not apply when there is a collective bargaining agreement between the employer and the laborer or other employee which provides otherwise.",
    "penalty_cite": "La. R.S. 23:632(A), (B)",
    "penalty_url": "https://legis.la.gov/Legis/Law.aspx?d=83946",
    "penalty_quote": "A. Except as provided for in Subsection B of this Section, any employer who fails or refuses to comply with the provisions of R.S. 23:631 shall be liable to the employee either for ninety days wages at the employee's daily rate of pay, or else for full wages from the time the employee's demand for payment is made until the employer shall pay or tender the amount of unpaid wages due to such employee, whichever is the lesser amount of penalty wages. ... If the court determines that the employer’s failure or refusal to pay the amount of wages owed was not in good faith, then the employer shall be subject to the penalty provided for in Subsection A of this Section.",
    "verified_at": "2026-12-14"
  },
  "MA": {
    "state": "MA",
    "status": "OK",
    "cite": "G.L. c. 149, § 148",
    "official_url": "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXXI/Chapter149/Section148",
    "deadline_days": null,
    "deadline_quote": "...but any employee leaving his employment shall be paid in full on the following regular pay day, and, in the absence of a regular pay day, on the following Saturday; and any employee discharged from such employment shall be paid in full on the day of his discharge, or in Boston as soon as the laws requiring pay rolls, bills and accounts to be certified shall have been complied with;",
    "penalty_cite": "G.L. c. 149, § 150",
    "penalty_url": "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXXI/Chapter149/Section150",
    "penalty_quote": "An employee so aggrieved who prevails in such an action shall be awarded treble damages, as liquidated damages, for any lost wages and other benefits and shall also be awarded the costs of the litigation and reasonable attorneys' fees.",
    "verified_at": "2026-12-14"
  },
  "MD": {
    "state": "MD",
    "status": "OK",
    "cite": "Md. Code, Lab. & Empl. § 3-505(a)",
    "official_url": "https://mgaleg.maryland.gov/2026RS/Statute_Web/gle/3-505.pdf",
    "deadline_days": null,
    "deadline_quote": "(a) Except as provided in subsection (b) of this section, each employer shall pay an employee or the authorized representative of an employee all wages due for work that the employee performed before the termination of employment, on or before the day on which the employee would have been paid the wages if the employment had not been terminated.",
    "penalty_cite": "Md. Code, Lab. & Empl. § 3-507.2(a), (b)",
    "penalty_url": "https://mgaleg.maryland.gov/2026RS/Statute_Web/gle/3-507.2.pdf",
    "penalty_quote": "(a) Notwithstanding any remedy available under § 3–507 of this subtitle, if an employer fails to pay an employee in accordance with § 3 –502 or § 3 –505 of this subtitle, after 2 weeks have elapsed from the date on which the employer is required to have paid the wages, the employee may bring an action against the employer to recover the unpaid wages. ... (b) If, in an action under subsection (a) of this section, a court finds that an employer withheld the wage of an employee in violation of this subtitle and not as a result of a bona fide dispute, the court may award the employee an amount not exceeding 3 times the wage, and reasonable counsel fees and other costs.",
    "verified_at": "2026-12-14"
  },
  "ME": {
    "state": "ME",
    "status": "OK",
    "cite": "26 M.R.S. § 626; 26 M.R.S. § 626-A",
    "official_url": "https://www.legislature.maine.gov/legis/statutes/26/title26sec626.html",
    "deadline_days": null,
    "deadline_quote": "An employee leaving employment must be paid in full no later than the employee's next established payday.",
    "penalty_cite": "26 M.R.S. § 626-A",
    "penalty_url": "https://www.legislature.maine.gov/legis/statutes/26/title26sec626-A.html",
    "penalty_quote": "Any employer is liable to the employee or employees for the amount of unpaid wages and health benefits. Upon a judgment being rendered in favor of any employee or employees, in any action brought to recover unpaid wages or health benefits under this subchapter, such judgment includes, in addition to the unpaid wages or health benefits adjudged to be due, a reasonable rate of interest, costs of suit including a reasonable attorney's fee, and an additional amount equal to twice the amount of unpaid wages as liquidated damages.",
    "verified_at": "2026-12-14"
  },
  "MN": {
    "state": "MN",
    "status": "OK",
    "cite": "Minn. Stat. § 181.13; Minn. Stat. § 181.14, subd. 1",
    "official_url": "https://www.revisor.mn.gov/statutes/?id=181.13",
    "deadline_days": null,
    "deadline_quote": "(a) When any employer employing labor within this state discharges an employee, the wages or commissions actually earned and unpaid at the time of the discharge are immediately due and payable upon demand of the employee. ... (a) When any such employee quits or resigns employment, the wages or commissions earned and unpaid at the time the employee quits or resigns shall be paid in full not later than the first regularly scheduled payday following the employee's final day of employment, unless an employee is subject to a collective bargaining agreement with a different provision. ... If the first regularly scheduled payday is less than five calendar days following the employee's final day of employment, full payment may be delayed until the second regularly scheduled payday but shall not exceed a total of 20 calendar days following the employee's final day of employment.",
    "penalty_cite": "Minn. Stat. § 181.13; Minn. Stat. § 181.14, subd. 2",
    "penalty_url": "https://www.revisor.mn.gov/statutes/?id=181.13",
    "penalty_quote": "In addition to recovering the wages and commissions actually earned and unpaid, the discharged employee may charge and collect a penalty equal to the amount of the employee's average daily earnings at the employee's regular rate of pay or the rate required by law, whichever rate is greater, for each day up to 15 days, that the employer is in default, until full payment or other settlement, satisfactory to the discharged employee, is made. ... Wages or commissions not paid within the required time period shall become immediately payable upon the demand of the employee. If the employee's earned wages or commissions are not paid within 24 hours after the demand, the employer shall be liable to the employee for a penalty equal to the amount of the employee's average daily earnings at the employee's regular rate of pay or the rate required by law, whichever rate is greater, for every day, not exceeding 15 days in all, until such payment or other settlement satisfactory to the employee is made.",
    "verified_at": "2026-12-14",
    "extra_urls": [
      {
        "label": "Minn. Stat. § 181.14",
        "url": "https://www.revisor.mn.gov/statutes/?id=181.14"
      }
    ]
  },
  "NC": {
    "state": "NC",
    "status": "OK",
    "cite": "N.C. Gen. Stat. § 95-25.7",
    "official_url": "https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_95/GS_95-25.7.html",
    "deadline_days": null,
    "deadline_quote": "Employees whose employment is discontinued for any reason shall be paid all wages due on or before the next regular payday either through the regular pay channels or by trackable mail if requested by the employee in writing.",
    "penalty_cite": "N.C. Gen. Stat. § 95-25.22(a); N.C. Gen. Stat. § 95-25.22(a1)",
    "penalty_url": "https://ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_95/GS_95-25.22.html",
    "penalty_quote": "Any employer who violates the provisions of G.S. 95-25.3 (Minimum Wage), G.S. 95-25.4 (Overtime), or G.S. 95-25.6 through 95-25.12 (Wage Payment) shall be liable to the employee or employees affected in the amount of their unpaid minimum wages, their unpaid overtime compensation, or their unpaid amounts due under G.S. 95-25.6 through 95-25.12, as the case may be, plus interest at the legal rate set forth in G.S. 24-1, from the date each amount first came due. ... In addition to the amounts awarded pursuant to subsection (a) of this section, the court shall award liquidated damages in an amount equal to the amount found to be due as provided in subsection (a) of this section, provided that if the employer shows to the satisfaction of the court that the act or omission constituting the violation was in good faith and that the employer had reasonable grounds for believing that the act or omission was not a violation of this Article, the court may, in its discretion, award no liquidated damages or may award any amount of liquidated damages not exceeding the amount found due as provided in subsection (a) of this section.",
    "verified_at": "2026-12-14"
  },
  "ND": {
    "state": "ND",
    "status": "OK",
    "cite": "N.D.C.C. § 34-14-03",
    "official_url": "https://ndlegis.gov/cencode/t34c14.pdf",
    "deadline_days": null,
    "deadline_quote": "Whenever an employee is discharged or terminated from employment by an employer, separates from employment voluntarily, or is suspended from work as the result of an industrial dispute, the employee's unpaid wages or compensation becomes due and payable at the regular paydays established in advance by the employer for the periods worked by the employee.",
    "penalty_cite": "N.D.C.C. § 34-14-03; N.D.C.C. § 34-14-09.1",
    "penalty_url": "https://ndlegis.gov/cencode/t34c14.pdf",
    "penalty_quote": "If the employer fails to pay the wages within the stated time, the employee may charge and collect wages in the sum agreed upon in the contract of employment for each day the employer is in default until the employer has paid in full, without rendering any service therefor, except the employee shall cease to draw wages or salary thirty days after such default.",
    "verified_at": "2026-12-14"
  },
  "NE": {
    "state": "NE",
    "status": "OK",
    "cite": "Neb. Rev. Stat. § 48-1230(4); Neb. Rev. Stat. § 48-1231(1)",
    "official_url": "https://www.nebraskalegislature.gov/laws/statutes.php?statute=48-1230",
    "deadline_days": null,
    "deadline_quote": "(4) Except as otherwise provided in section 48-1230.01: (a) Whenever an employer, other than a political subdivision, separates an employee from the payroll, the unpaid wages shall become due on the next regular payday or within two weeks of the date of termination, whichever is sooner; and ... (b) Whenever a political subdivision separates an employee from the payroll, the unpaid wages shall become due within two weeks of the next regularly scheduled meeting of the governing body of the political subdivision if such employee is separated from the payroll at least one week prior to such meeting, or if an employee of a political subdivision is separated from the payroll less than one week prior to the next regularly scheduled meeting of the governing body of the political subdivision, the unpaid wages shall be due within two weeks of the following regularly scheduled meeting of the governing body of the political subdivision.",
    "penalty_cite": "Neb. Rev. Stat. § 48-1231(1)",
    "penalty_url": "https://nebraskalegislature.gov/laws/statutes.php?statute=48-1231",
    "penalty_quote": "(1) An employee having a claim for wages which are not paid within thirty days of the regular payday designated or agreed upon may institute suit for such unpaid wages in the proper court. If an employee establishes a claim and secures judgment on the claim, such employee shall be entitled to recover the full amount of the judgment and all costs of such suit, including reasonable attorney's fees.",
    "verified_at": "2026-12-14"
  },
  "NH": {
    "state": "NH",
    "status": "OK",
    "cite": "RSA 275:44, I; RSA 275:44, II; RSA 275:44, IV",
    "official_url": "https://gc.nh.gov/rsa/html/XXIII/275/275-44.htm",
    "deadline_days": null,
    "deadline_quote": "I. Whenever an employer discharges an employee, the employer shall pay the employee's wages in full within 72 hours. ... II. Whenever an employee quits or resigns, the employer shall pay the employee's wages no later than the next regular payday, as provided under RSA 275:43, either through the regular pay channels or by mail if requested by the employee, except that if the employee gives at least one pay period's notice of intention to quit the employer shall pay all wages earned by the employee within 72 hours.",
    "penalty_cite": "RSA 275:44, IV",
    "penalty_url": "https://gc.nh.gov/rsa/html/XXIII/275/275-44.htm",
    "penalty_quote": "If an employer willfully and without good cause fails to pay an employee wages as required under paragraphs I, II or III of this section, such employer shall be additionally liable to the employee for liquidated damages in the amount of 10 percent of the unpaid wages for each day except Sunday and legal holidays upon which such failure continues after the day upon which payment is required or in an amount equal to the unpaid wages, whichever is smaller; except that, for the purpose of such liquidated damages such failure shall not be deemed to continue after the date of filing of a petition in bankruptcy with respect to the employer if he is adjudicated bankrupt upon such petition.",
    "verified_at": "2026-12-14"
  },
  "OK": {
    "state": "OK",
    "status": "OK",
    "cite": "40 O.S. § 165.3(A)",
    "official_url": "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os40.pdf",
    "deadline_days": null,
    "deadline_quote": "Whenever an employee's employment terminates, the employer shall pay the employee's wages in full, less offsets and less any amount over which a bona fide disagreement exists, as defined by Section 165.1 of this title, at the next regular designated payday established for the pay period in which the work was performed either through the regular pay channels or by certified mail postmarked within the deadlines herein specified if requested by the employee, unless provided otherwise by a collective bargaining agreement that covers the employee.",
    "penalty_cite": "40 O.S. § 165.3(B)",
    "penalty_url": "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os40.pdf",
    "penalty_quote": "If an employer fails to pay an employee wages as required under subsection A of this section, such employer shall be additionally liable to the employee for liquidated damages in the amount of two percent (2%) of the unpaid wages for each day upon which such failure shall continue after the day the wages were earned and due if the employer willfully withheld wages over which there was no bona fide disagreement; or in an amount equal to the unpaid wages, whichever is smaller; provided, however, that for the purpose of such liquidated damages such failure shall not be deemed to continue after the date of the filing of a petition in bankruptcy with respect to the employer if he thereafter shall have been adjudicated bankrupt upon such petition.",
    "verified_at": "2026-12-14"
  },
  "OR": {
    "state": "OR",
    "status": "OK",
    "cite": "ORS 652.140(1), (2)(a)-(b)",
    "official_url": "https://www.oregonlegislature.gov/bills_laws/ors/ors652.html",
    "deadline_days": null,
    "deadline_quote": "When an employer discharges an employee or when employment is terminated by mutual agreement, all wages earned and unpaid at the time of the discharge or termination become due and payable not later than the end of the first business day after the discharge or termination. ... When an employee who does not have a contract for a definite period quits employment, all wages earned and unpaid at the time of quitting become due and payable immediately if the employee has given to the employer not less than 48 hours’ notice, excluding Saturdays, Sundays and holidays, of intention to quit employment. ... Except as provided in paragraph (c) of this subsection, if the employee has not given to the employer the notice described in paragraph (a) of this subsection, the wages become due and payable within five days, excluding Saturdays, Sundays and holidays, after the employee has quit, or at the next regularly scheduled payday after the employee has quit, whichever event first occurs.",
    "penalty_cite": "ORS 652.150(1), (2)(a)",
    "penalty_url": "https://www.oregonlegislature.gov/bills_laws/ors/ors652.html",
    "penalty_quote": "(1) Except as provided in subsections (2) and (3) of this section, if an employer willfully fails to pay any wages or compensation of any employee whose employment ceases, as provided in ORS 652.140 and 652.145, then, as a penalty for the nonpayment, the wages or compensation of the employee shall continue from the due date thereof at the same hourly rate for eight hours per day until paid or until action therefor is commenced. ... (a) In no case shall the penalty wages or compensation continue for more than 30 days from the due date;",
    "verified_at": "2026-12-14"
  },
  "PA": {
    "state": "PA",
    "status": "OK",
    "cite": "43 P.S. § 260.5(a)",
    "official_url": "https://www.palegis.us/statutes/unconsolidated/law-information/view-statute?txtType=PDF&amp=&SessYr=1961&amp=&ActNum=0329.&amp=&SessInd=0",
    "deadline_days": null,
    "deadline_quote": "Whenever an employer separates an employe from the payroll, or whenever an employe quits or resigns his employment, the wages or compensation earned shall become due and payable not later than the next regular payday of his employer on which such wages would otherwise be due and payable.",
    "penalty_cite": "43 P.S. § 260.10",
    "penalty_url": "https://www.palegis.us/statutes/unconsolidated/law-information/view-statute?txtType=PDF&amp=&SessYr=1961&amp=&ActNum=0329.&amp=&SessInd=0",
    "penalty_quote": "Where wages remain unpaid for thirty days beyond the regularly scheduled payday, or, in the case where no regularly scheduled payday is applicable, for sixty days beyond the filing by the employe of a proper claim or for sixty days beyond the date of the agreement, award or other act making wages payable, or where shortages in the wage payments made exceed five percent (5%) of the gross wages payable on any two regularly scheduled paydays in the same calendar quarter, and no good faith contest or dispute of any wage claim including the good faith assertion of a right of set-off or counter-claim exists accounting for such non-payment, the employe shall be entitled to claim, in addition, as liquidated damages an amount equal to twenty-five percent (25%) of the total amount of wages due, or five hundred dollars ($500), whichever is greater.",
    "verified_at": "2026-12-14"
  },
  "RI": {
    "state": "RI",
    "status": "OK",
    "cite": "R.I. Gen. Laws § 28-14-4(a)",
    "official_url": "https://webserver.rilegislature.gov/Statutes/TITLE28/28-14/28-14-4.htm",
    "deadline_days": null,
    "deadline_quote": "Whenever an employee separates or is separated from the payroll of an employer, the unpaid wages or compensation of the employee shall become due on the next regular payday and payable at the usual place of payment.",
    "penalty_cite": "R.I. Gen. Laws § 28-14-19.2(a)",
    "penalty_url": "https://webserver.rilegislature.gov/Statutes/TITLE28/28-14/28-14-19.2.htm",
    "penalty_quote": "An aggrieved party shall be entitled to recover any unpaid wages and/or benefits, compensatory damages, and liquidated damages in an amount up to two (2) times the amount of unpaid wages and/or benefits owed, as well as an award of appropriate equitable relief, including reinstatement of employment, fringe benefits and seniority rights, and reasonable attorney’s fees and costs, and/or such other appropriate relief or penalties authorized under this chapter and chapter 12 of this title.",
    "verified_at": "2026-12-14"
  },
  "TX": {
    "state": "TX",
    "status": "OK",
    "cite": "Tex. Lab. Code § 61.014(a), (b)",
    "official_url": "https://tcss.legis.texas.gov/resources/LA/htm/LA.61.htm",
    "deadline_days": null,
    "deadline_quote": "An employer shall pay in full an employee who is discharged from employment not later than the sixth day after the date the employee is discharged. ... An employer shall pay in full an employee who leaves employment other than by discharge not later than the next regularly scheduled payday.",
    "penalty_cite": "Tex. Lab. Code § 61.053(a), (c)",
    "penalty_url": "https://tcss.legis.texas.gov/resources/LA/htm/LA.61.htm",
    "penalty_quote": "If the commission examiner, a wage claim appeal tribunal, or the commission determines that an employer acted in bad faith in not paying wages as required by this chapter, the examiner, tribunal, or commission, in addition to ordering the payment of the wages, may assess an administrative penalty against the employer. ... An administrative penalty assessed under this section may not exceed the lesser of: (1) the amount of the wages in question or claimed; or (2) $1,000.",
    "verified_at": "2026-12-14"
  },
  "UT": {
    "state": "UT",
    "status": "OK",
    "cite": "Utah Code § 34-28-5(1)(a) (discharge); § 34-28-5(2) (resignation)",
    "official_url": "https://le.utah.gov/xcode/Title34/Chapter28/C34-28_1800010118000101.pdf",
    "deadline_days": null,
    "deadline_quote": "(a) When an employer separates an employee from the employer's payroll the unpaid wages of the employee become due immediately, and the employer shall pay the wages to the employee within 24 hours of the time of separation at the specified place of payment. ... If an employee does not have a written contract for a definite period and resigns the employee's employment, the wages earned and unpaid together with any deposit held by the employer and properly belonging to the resigned employee for the performance of the employee's employment duties become due and payable on the next regular payday.",
    "penalty_cite": "Utah Code § 34-28-5(1)(c)(i)-(ii)",
    "penalty_url": "https://le.utah.gov/xcode/Title34/Chapter28/C34-28_1800010118000101.pdf",
    "penalty_quote": "In case of failure to pay wages due an employee within 24 hours of written demand, the wages of the employee shall continue from the date of demand until paid, but in no event to exceed 60 days, at the same rate that the employee received at the time of separation.",
    "verified_at": "2026-12-14"
  },
  "VA": {
    "state": "VA",
    "status": "OK",
    "cite": "Va. Code § 40.1-29(B)",
    "official_url": "https://law.lis.virginia.gov/vacode/title40.1/chapter3/section40.1-29/",
    "deadline_days": null,
    "deadline_quote": "Upon termination of employment an employee shall be paid all wages due him for work performed prior thereto; such payment shall be made on or before the date on which he would have been paid for such work had his employment not been terminated.",
    "penalty_cite": "Va. Code § 40.1-29(H)",
    "penalty_url": "https://law.lis.virginia.gov/vacode/title40.1/chapter3/section40.1-29/",
    "penalty_quote": "In addition to being subject to any other penalty provided by the provisions of this section, any employer who fails to make payment of wages shall be liable for the payment of all wages due, and an additional equal amount as liquidated damages, plus interest at an annual rate of eight percent accruing from the date the wages were due.",
    "verified_at": "2026-12-14"
  },
  "VT": {
    "state": "VT",
    "status": "OK",
    "cite": "21 V.S.A. § 342(b)(1)-(2)",
    "official_url": "https://legislature.vermont.gov/statutes/section/21/005/00342",
    "deadline_days": null,
    "deadline_quote": "(b) An employee who: (1) voluntarily leaves employment shall be paid on the last regular pay day, or if there is no regular pay day, on the following Friday; (2) is discharged from employment shall be paid within 72 hours of discharge;",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-14"
  },
  "WA": {
    "state": "WA",
    "status": "OK",
    "cite": "RCW 49.48.010(2)",
    "official_url": "https://app.leg.wa.gov/RCW/default.aspx?cite=49.48.010",
    "deadline_days": null,
    "deadline_quote": "(2) When any employee shall cease to work for an employer, whether by discharge or by voluntary withdrawal, the wages due him or her on account of his or her employment shall be paid to him or her at the end of the established pay period: PROVIDED, HOWEVER, That this subsection shall not apply when workers are engaged in an employment that normally involves working for several employers in the same industry interchangeably, and the several employers or some of them cooperate to establish a plan for the weekly payment of wages at a central place or places and in accordance with a unified schedule of paydays providing for at least one payday each week; but this subsection shall not apply to any such plan until ten days after notice of their intention to set up such a plan shall have been given to the director of labor and industries by the employers who cooperate to establish the plan;",
    "penalty_cite": "RCW 49.52.070",
    "penalty_url": "https://app.leg.wa.gov/rcw/default.aspx?cite=49.52.070",
    "penalty_quote": "Any employer and any officer, vice principal or agent of any employer who shall violate any of the provisions of RCW 49.52.050 (1) and (2) shall be liable in a civil action by the aggrieved employee or his or her assignee to judgment for twice the amount of the wages unlawfully rebated or withheld by way of exemplary damages, together with costs of suit and a reasonable sum for attorney's fees: PROVIDED, HOWEVER, That the benefits of this section shall not be available to any employee who has knowingly submitted to such violations.",
    "verified_at": "2026-12-14"
  },
  "WI": {
    "state": "WI",
    "status": "OK",
    "cite": "Wis. Stat. § 109.03(2)",
    "official_url": "https://docs.legis.wisconsin.gov/statutes/statutes/109/03",
    "deadline_days": null,
    "deadline_quote": "Any employee, except a sales agent employed on a commission basis, not having a written contract for a definite period, who quits employment or who is discharged from employment shall be paid in full by no later than the date on which the employee regularly would have been paid under the employer’s established payroll schedule or the date of payment required under sub. (1), whichever is earlier.",
    "penalty_cite": "Wis. Stat. § 109.11(2)(b)",
    "penalty_url": "https://docs.legis.wisconsin.gov/statutes/statutes/109/11",
    "penalty_quote": "In a wage claim action that is commenced after the department has completed its investigation under s. 109.09 (1) and its attempts to settle and compromise the wage claim under sub. (1), a circuit court may order the employer to pay to the employee, in addition to the amount of wages due and unpaid to an employee and in addition to or in lieu of the criminal penalties specified in sub. (3), increased wages of not more than 100 percent of the amount of those wages due and unpaid.",
    "verified_at": "2026-12-14"
  },
  "WV": {
    "state": "WV",
    "status": "OK",
    "cite": "W. Va. Code § 21-5-4(b)",
    "official_url": "https://code.wvlegislature.gov/21-5-4/",
    "deadline_days": null,
    "deadline_quote": "Whenever a person, firm, or corporation discharges an employee, or whenever an employee quits or resigns from employment, the person, firm or corporation shall pay the employee’s wages due for work that the employee performed prior to the separation of employment on or before the next regular payday on which the wages would otherwise be due and payable: Provided, That fringe benefits, as defined in section one of this article, that are provided an employee pursuant to an agreement between the employee and employer and that are due, but pursuant to the terms of the agreement, are to be paid at a future date or upon additional conditions which are ascertainable are not subject to this subsection and are not payable on or before the next regular payday, but shall be paid according to the terms of the agreement.",
    "penalty_cite": "W. Va. Code § 21-5-4(e)",
    "penalty_url": "https://code.wvlegislature.gov/21-5-4/",
    "penalty_quote": "If a person, firm, or corporation fails to pay an employee wages as required under this section, the person, firm, or corporation, in addition to the amount which was unpaid when due, is liable to the employee for two times that unpaid amount as liquidated damages.",
    "verified_at": "2026-12-14"
  },
  "WY": {
    "state": "WY",
    "status": "OK",
    "cite": "W.S. § 27-4-104(a)",
    "official_url": "https://wyoleg.gov/statutes/compress/title27.pdf",
    "deadline_days": null,
    "deadline_quote": "Whenever an employee quits service or is discharged, the employee shall be paid whatever wages are due him in lawful money of the United States of America, or by check or draft which can be cashed at a bank, no later than the employer's usual practice on regularly scheduled payroll dates or at a time specified under the terms of a collective bargaining agreement between the employer and the employee. ... This section does not apply to the earnings of a sales agent employed on a commission basis and having custody of accounts, money or goods of his principal where the net amount due the agent may not be determinable except after an audit or verification of sales, accounts, funds or stocks.",
    "penalty_cite": "W.S. § 27-4-104(b)",
    "penalty_url": "https://wyoleg.gov/statutes/compress/title27.pdf",
    "penalty_quote": "Whenever an employee who has quit, has been discharged from service, or because of action taken by the employer is prevented from working has cause to bring suit for wages earned and due, and shall establish in court the amount which is justly due, the court shall allow to the plaintiff interest on the past due wages at the rate of eighteen percent (18%) per annum from the date of discharge or termination or from the date when unpaid wages are required to be paid as specified in this act, together with a reasonable attorney fee and all costs of suit.",
    "verified_at": "2026-12-14"
  }
};
