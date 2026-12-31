// IFDO-REDESIGN law cards: residential security deposit return, one per state.
// Every quote below was matched word for word (each '...'-separated piece, in order) against the
// state's official statute page fetched 2026-12-14 (verify script: docs/superpowers/research/deposit/verify_cards.py).
// Research notes per state: docs/superpowers/research/deposit/<XX>.json. Re-verify before changing any quote.
// A state missing here (or not status OK) gets the library template instead of a custom letter.
export type DepositCard = {
  state: string;
  status: "OK";
  cite: string;
  official_url: string;
  deadline_days: number | null;
  deadline_quote: string;
  penalty_cite: string | null;
  penalty_url: string | null;
  penalty_quote: string | null;
  /** IN (ANSWERS-1218-I): a second section the letter must quote, the tenant's written mailing-address notice. */
  notice_cite?: string | null;
  notice_quote?: string | null;
  verified_at: string;
  /** Other official pages a quote also draws on (shown as sources; checked by the monthly re-check). */
  extra_urls?: Array<{ label: string; url: string }>;
};

export const DEPOSIT_CARDS: Record<string, DepositCard> = {
  "AK": {
    "state": "AK",
    "status": "OK",
    "cite": "AS 34.03.070",
    "official_url": "https://www.akleg.gov/basis/statutes.asp?media=print&secStart=34.03.070&secEnd=34.03.070",
    "deadline_days": null,
    "penalty_cite": "AS 34.03.070",
    "penalty_url": "https://www.akleg.gov/basis/statutes.asp?media=print&secStart=34.03.070&secEnd=34.03.070",
    "verified_at": "2026-12-14",
    "deadline_quote": "If the landlord or tenant gives notice that complies with AS 34.03.290, the landlord shall mail the written notice and refund required by (b) of this section within 14 days after the tenancy is terminated and possession is delivered by the tenant, except the landlord shall have 30 days after the tenancy is terminated to mail the refund if costs are deducted for damages that the landlord has suffered because of the tenant's noncompliance with AS 34.03.120. If the tenant does not give notice that complies with AS 34.03.290, the landlord shall mail the written notice and refund required by (b) of this section within 30 days after the tenancy is terminated, possession is delivered by the tenant, or the landlord becomes aware that the dwelling unit is abandoned.",
    "penalty_quote": "If the landlord wilfully fails to comply with (b) of this section, the tenant may recover an amount not to exceed twice the actual amount withheld."
  },
  "AZ": {
    "state": "AZ",
    "status": "OK",
    "cite": "A.R.S. § 33-1321",
    "official_url": "https://azleg.gov/ars/33/01321.htm",
    "deadline_days": 14,
    "penalty_cite": "A.R.S. § 33-1321",
    "penalty_url": "https://azleg.gov/ars/33/01321.htm",
    "verified_at": "2026-12-14",
    "deadline_quote": "Within fourteen days, excluding Saturdays, Sundays or other legal holidays, after termination of the tenancy and delivery of possession and demand by the tenant the landlord shall provide the tenant an itemized list of all deductions together with the amount due and payable to the tenant, if any.",
    "penalty_quote": "If the landlord fails to comply with subsection D of this section, the tenant may recover the property and money due the tenant together with damages in an amount equal to twice the amount wrongfully withheld."
  },
  "CA": {
    "state": "CA",
    "status": "OK",
    "cite": "Cal. Civ. Code § 1950.5",
    "official_url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1950.5",
    "deadline_days": null,
    "deadline_quote": "No later than 21 calendar days after the tenant has vacated the premises, ... the landlord shall furnish the tenant, ... a copy of an itemized statement indicating the basis for, and the amount of, any security received and the disposition of the security, and shall return any remaining portion of the security to the tenant",
    "penalty_cite": "Cal. Civ. Code § 1950.5",
    "penalty_url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1950.5",
    "penalty_quote": "The bad faith claim or retention by a landlord or the landlord’s successors in interest of the security or any portion thereof in violation of this section, or the bad faith demand of replacement of security in violation of subdivision (k), may subject the landlord or the landlord’s successors in interest to statutory damages of up to twice the amount of the security, in addition to actual damages.",
    "verified_at": "2026-12-14"
  },
  "CO": {
    "state": "CO",
    "status": "OK",
    "cite": "C.R.S. § 38-12-103",
    "official_url": "https://content.leg.colorado.gov/sites/default/files/images/olls/crs2024-title-38.pdf",
    "deadline_days": null,
    "penalty_cite": "C.R.S. § 38-12-103",
    "penalty_url": "https://content.leg.colorado.gov/sites/default/files/images/olls/crs2024-title-38.pdf",
    "verified_at": "2026-12-14",
    "deadline_quote": "(1) A landlord shall, within one month after the termination of a lease or surrender and acceptance of the premises, whichever occurs last, return to the tenant the full security deposit deposited with the landlord by the tenant, unless the lease agreement specifies a longer period of time, but not to exceed sixty days.",
    "penalty_quote": "The willful retention of a security deposit in violation of this section shall render a landlord liable for treble the amount of that portion of the security deposit wrongfully withheld from the tenant, together with reasonable attorney fees and court costs; except that the tenant has the obligation to give notice to the landlord of his intention to file legal proceedings a minimum of seven days prior to filing said action."
  },
  "CT": {
    "state": "CT",
    "status": "OK",
    "cite": "Conn. Gen. Stat. § 47a-21",
    "official_url": "https://cga.ct.gov/current/PUB/chap_831.htm",
    "deadline_days": null,
    "penalty_cite": "Conn. Gen. Stat. § 47a-21",
    "penalty_url": "https://cga.ct.gov/current/PUB/chap_831.htm",
    "verified_at": "2026-12-14",
    "deadline_quote": "Upon termination of a tenancy, any tenant may notify the landlord in writing of such tenant's forwarding address. Not later than twenty-one days after termination of a tenancy or fifteen days after receiving written notification of such tenant's forwarding address, whichever is later, each landlord other than a rent receiver shall deliver to the tenant or former tenant at such forwarding address either (A) the full amount of the security deposit paid by such tenant plus accrued interest, or (B) the balance of such security deposit and accrued interest after deduction for any damages suffered by such landlord by reason of such tenant's failure to comply with such tenant's obligations, together with a written statement itemizing the nature and amount of such damages.",
    "penalty_quote": "Any landlord who violates any provision of this subsection shall be liable for twice the amount of any security deposit paid by such tenant, except that, if the only violation is the failure to deliver the accrued interest, such landlord shall be liable for ten dollars or twice the amount of the accrued interest, whichever is greater."
  },
  "DE": {
    "state": "DE",
    "status": "OK",
    "cite": "25 Del. C. § 5514",
    "official_url": "https://delcode.delaware.gov/title25/c055/",
    "deadline_days": null,
    "penalty_cite": "25 Del. C. § 5514",
    "penalty_url": "https://delcode.delaware.gov/title25/c055/",
    "verified_at": "2026-12-14",
    "deadline_quote": "If the landlord is not entitled to all or any portion of the security deposit, the landlord shall remit the security deposit within 20 days of the expiration or termination of the rental agreement. ... Within 20 days after the termination or expiration of any rental agreement, the landlord shall provide the tenant with an itemized list of damages to the premises and the estimated costs of repair for each and shall tender payment for the difference between the security deposit and such costs of repair of damage to the premises.",
    "penalty_quote": "Failure to remit the security deposit or the difference between the security deposit and the amount set forth in the list of damages within 20 days from the expiration or termination of the rental agreement shall entitle the tenant to double the amount wrongfully withheld."
  },
  "FL": {
    "state": "FL",
    "status": "OK",
    "cite": "Fla. Stat. § 83.49",
    "official_url": "https://www.flsenate.gov/Laws/Statutes/2026/0083.49",
    "deadline_days": 15,
    "penalty_cite": "Fla. Stat. § 83.49",
    "penalty_url": "https://www.flsenate.gov/Laws/Statutes/2026/0083.49",
    "verified_at": "2026-12-23",
    "deadline_quote": "Upon the vacating of the premises for termination of the rental agreement, if the landlord does not intend to impose a claim on the security deposit, the landlord must return the security deposit, together with interest if otherwise required, within 15 days after the termination of the rental agreement. If the landlord intends to impose a claim on the deposit, the landlord must, within 30 days after the termination of the rental agreement, provide the tenant written notice by certified mail to the tenant’s last known mailing address or by e-mail in accordance with s. 83.505 of his or her intention to impose a claim on the deposit and the reason for imposing the claim.",
    "penalty_quote": "If the landlord fails to give the required written notice within the 30-day period, he or she forfeits the right to impose a claim upon the security deposit and may not seek a setoff against the deposit but may file an action for damages after returning the security deposit to the tenant."
  },
  "GA": {
    "state": "GA",
    "status": "OK",
    "cite": "O.C.G.A. § 44-7-34(a)",
    "official_url": "https://www.legis.ga.gov/api/document/docs/default-source/joint-features-document-library/t44-ch1-7-(v31)-pdf.pdf",
    "deadline_days": null,
    "deadline_quote": "Within 30 days after obtaining possession of the premises as provided in subsection (b) of Code Section 44-7-33, a landlord shall return to the tenant the full security deposit which was deposited with the landlord by the tenant.",
    "penalty_cite": "O.C.G.A. § 44-7-35(c)",
    "penalty_url": "https://www.legis.ga.gov/api/document/docs/default-source/joint-features-document-library/t44-ch1-7-(v31)-pdf.pdf",
    "penalty_quote": "Any landlord who fails to return any part of a security deposit which is required to be returned to a tenant pursuant to this article shall be liable to the tenant in the amount of three times the sum improperly withheld plus reasonable attorney’s fees; provided, however, that the landlord shall be liable only for the sum erroneously withheld if the landlord shows by the preponderance of the evidence that the withholding was not intentional and resulted from a bona ﬁde error which occurred in spite of the existence of procedures reasonably designed to avoid such errors.",
    "verified_at": "2026-12-14"
  },
  "HI": {
    "state": "HI",
    "status": "OK",
    "cite": "Haw. Rev. Stat. § 521-44",
    "official_url": "https://data.capitol.hawaii.gov/hrscurrent/Vol12_Ch0501-0588/HRS0521/HRS_0521-0044.htm",
    "deadline_days": null,
    "penalty_cite": null,
    "penalty_url": null,
    "verified_at": "2026-12-14",
    "deadline_quote": "The security deposit, or the portion of the security deposit remaining after the landlord has claimed and retained amounts authorized under this section, if any, shall be returned to the tenant not later than fourteen days after the termination of the rental agreement. If the landlord does not furnish the tenant with the written notice and other information required by this subsection, within fourteen days after the termination of the rental agreement, the landlord shall not be entitled to retain the security deposit or any part of it, and the landlord shall return the entire amount of the security deposit to the tenant.",
    "penalty_quote": null
  },
  "IA": {
    "state": "IA",
    "status": "OK",
    "cite": "Iowa Code § 562A.12",
    "official_url": "https://www.legis.iowa.gov/docs/code/2026/562A.12.pdf",
    "deadline_days": 30,
    "penalty_cite": "Iowa Code § 562A.12",
    "penalty_url": "https://www.legis.iowa.gov/docs/code/2026/562A.12.pdf",
    "verified_at": "2026-12-14",
    "deadline_quote": "A landlord shall, within thirty days from the date of termination of the tenancy and receipt of the tenant's mailing address or delivery instructions, return the rental deposit to the tenant or furnish to the tenant a written statement showing the specific reason for withholding of the rental deposit or any portion thereof.",
    "penalty_quote": "The bad-faith retention of a deposit by a landlord, or any portion of the rental deposit, in violation of this section shall subject the landlord to punitive damages not to exceed twice the monthly rental payment in addition to actual damages."
  },
  "ID": {
    "state": "ID",
    "status": "OK",
    "cite": "Idaho Code § 6-321",
    "official_url": "https://legislature.idaho.gov/statutesrules/idstat/title6/t6ch3/sect6-321/",
    "deadline_days": 21,
    "penalty_cite": null,
    "penalty_url": null,
    "verified_at": "2026-12-14",
    "deadline_quote": "(2) Refunds shall be made within twenty-one (21) days if no time is fixed by agreement and, in any event, within thirty (30) days after surrender of the premises by the tenant.",
    "penalty_quote": null
  },
  "IL": {
    "state": "IL",
    "status": "OK",
    "cite": "765 ILCS 710/1",
    "official_url": "https://www.ilga.gov/Documents/legislation/ilcs/documents/076507100K1.htm",
    "deadline_days": null,
    "penalty_cite": "765 ILCS 710/1",
    "penalty_url": "https://www.ilga.gov/Documents/legislation/ilcs/documents/076507100K1.htm",
    "verified_at": "2026-12-14",
    "deadline_quote": "Except as provided in subsection (b), a lessor of residential real property who has received a security deposit from a lessee to secure the payment of rent or to compensate for damage to the leased premises may not withhold any part of that deposit as reimbursement for property damage unless the lessor has, within 30 days of the date that the lessee vacated the leased premises or within 30 days of the date the lessee's right of possession ends, whichever is later, furnished to the lessee, by personal delivery, by postmarked mail directed to his or her last known address, or by electronic mail to a verified electronic mail address provided by the lessee, an itemized statement of the damage allegedly caused to the leased premises and the estimated or actual cost for repairing or replacing each item on that statement, attaching the paid receipts, or copies thereof, for the repair or replacement. ... If no such statement and receipts, or copies thereof, are furnished to the lessee as required by this Section, the lessor shall return the security deposit in full within 45 days of the date that the lessee vacated the premises, delivered in person or by postmarked mail directed to the last known address of the lessee or another address provided by the lessee.",
    "penalty_quote": "Upon a finding by a circuit court that a lessor has refused to supply the itemized statement required by this Section, or has supplied such statement in bad faith, and has failed or refused to return the amount of the security deposit due within the time limits provided, the lessor shall be liable for an amount equal to twice the amount of the security deposit due, together with court costs and reasonable attorney's fees."
  },
  "KS": {
    "state": "KS",
    "status": "OK",
    "cite": "K.S.A. 58-2550",
    "official_url": "https://www.ksrevisor.gov/statutes/chapters/ch58/058_025_0050.html",
    "deadline_days": null,
    "penalty_cite": "K.S.A. 58-2550",
    "penalty_url": "https://www.ksrevisor.gov/statutes/chapters/ch58/058_025_0050.html",
    "verified_at": "2026-12-14",
    "deadline_quote": "If the landlord proposes to retain any portion of the security deposit for expenses, damages or other legally allowable charges under the provisions of the rental agreement, other than rent, the landlord shall return the balance of the security deposit to the tenant within 14 days after the determination of the amount of such expenses, damages or other charges, but in no event to exceed 30 days after termination of the tenancy, delivery of possession and demand by the tenant.",
    "penalty_quote": "If the landlord fails to comply with subsection (b) of this section, the tenant may recover that portion of the security deposit due together with damages in an amount equal to 1½ the amount wrongfully withheld."
  },
  "LA": {
    "state": "LA",
    "status": "OK",
    "cite": "La. R.S. 9:3251",
    "official_url": "https://legis.la.gov/Legis/Law.aspx?d=107468",
    "deadline_days": 30,
    "penalty_cite": "La. R.S. 9:3252",
    "penalty_url": "https://legis.la.gov/Legis/Law.aspx?d=107469",
    "verified_at": "2026-12-14",
    "deadline_quote": "Any advance or deposit of money furnished by a tenant or lessee to a landlord or lessor to secure the performance of any part of a written or oral lease or rental agreement shall be returned to the tenant or lessee of residential or dwelling premises within one month after the lease shall terminate.",
    "penalty_quote": "The willful failure to comply with R.S. 9:3251 shall give the tenant or lessee the right to recover any portion of the security deposit wrongfully retained and three hundred dollars or twice the amount of the portion of the security deposit wrongfully retained, whichever is greater, from the landlord or lessor, or from the lessor's successor in interest."
  },
  "MA": {
    "state": "MA",
    "status": "OK",
    "cite": "M.G.L. c. 186, § 15B",
    "official_url": "https://malegislature.gov/Laws/GeneralLaws/Chapter186/Section15B",
    "deadline_days": 30,
    "penalty_cite": "M.G.L. c. 186, § 15B",
    "penalty_url": "https://malegislature.gov/Laws/GeneralLaws/Chapter186/Section15B",
    "verified_at": "2026-12-14",
    "deadline_quote": "(4) The lessor shall, within thirty days after the termination of occupancy under a tenancy-at-will or the end of the tenancy as specified in a valid written lease agreement, return to the tenant the security deposit or any balance thereof; provided, however, that the lessor may deduct from such security deposit for the following: (i) any unpaid rent or water charges which have not been validly withheld or deducted pursuant to any general or special law (ii) any unpaid increase in real estate taxes which the tenant is obligated to pay pursuant to a tax escalation clause which conforms to the requirements of section fifteen C; and (iii) a reasonable amount necessary to repair any damage caused to the dwelling unit by the tenant or any person under the tenant's control or on the premises with the tenant's consent, reasonable wear and tear excluded.",
    "penalty_quote": "...the tenant shall be awarded damages in an amount equal to three times the amount of such security deposit or balance thereof to which the tenant is entitled plus interest at the rate of five per cent from the date when such payment became due, together with court costs and reasonable attorney's fees."
  },
  "MD": {
    "state": "MD",
    "status": "OK",
    "cite": "Md. Code, Real Prop. § 8-203",
    "official_url": "https://mgaleg.maryland.gov/2026RS/Statute_Web/grp/8-203.html",
    "deadline_days": 45,
    "penalty_cite": "Md. Code, Real Prop. § 8-203",
    "penalty_url": "https://mgaleg.maryland.gov/2026RS/Statute_Web/grp/8-203.html",
    "verified_at": "2026-12-14",
    "deadline_quote": "Within 45 days after the end of the tenancy, the landlord shall return the security deposit to the tenant...",
    "penalty_quote": "(2) If the landlord fails to comply with this requirement, the landlord forfeits the right to withhold any part of the security deposit for damages."
  },
  "ME": {
    "state": "ME",
    "status": "OK",
    "cite": "14 M.R.S. § 6033",
    "official_url": "https://legislature.maine.gov/legis/statutes/14/title14sec6033.html",
    "deadline_days": null,
    "penalty_cite": "14 M.R.S. § 6033",
    "penalty_url": "https://legislature.maine.gov/legis/statutes/14/title14sec6033.html",
    "verified_at": "2026-12-14",
    "deadline_quote": "A landlord shall return to a tenant the full security deposit deposited with the landlord by the tenant or, if there is actual cause for retaining the security deposit or any portion of it, the landlord shall provide the tenant with a written statement itemizing the reasons for the retention of the security deposit or any portion of it: ... In the case of a written rental agreement, within the time, not to exceed 30 days, stated in the agreement; and ... In the case of a tenancy at will, within 21 days after the termination of the tenancy or the surrender and acceptance of the premises, whichever occurs later.",
    "penalty_quote": "If a landlord fails to provide a written statement or to return the security deposit within the time specified in subsection 2, the landlord shall forfeit his right to withhold any portion of the security deposit."
  },
  "MI": {
    "state": "MI",
    "status": "OK",
    "cite": "MCL 554.609",
    "official_url": "https://www.legislature.mi.gov/documents/mcl/pdf/mcl-554-609.pdf",
    "deadline_days": 30,
    "penalty_cite": "MCL 554.613",
    "penalty_url": "https://legislature.mi.gov/documents/mcl/pdf/mcl-554-613.pdf",
    "verified_at": "2026-12-14",
    "deadline_quote": "(1) In case of damage to the rental unit or other obligation against the security deposit, the landlord shall mail to the tenant, within 30 days after the termination of occupancy, a notice of damages that contains an itemized list of damages claimed for which the security deposit may be used as provided in section 7, including the estimated cost of repair of each damaged property item and the amounts and bases on which the landlord intends to assess the tenant.",
    "penalty_quote": "Failure of the landlord to comply fully with this section constitutes waiver of all claimed damages and makes him liable to the tenant for double the amount of the security deposit retained."
  },
  "MN": {
    "state": "MN",
    "status": "OK",
    "cite": "Minn. Stat. § 504B.178",
    "official_url": "https://www.revisor.mn.gov/statutes/?id=504B.178",
    "deadline_days": 21,
    "penalty_cite": "Minn. Stat. § 504B.178",
    "penalty_url": "https://www.revisor.mn.gov/statutes/?id=504B.178",
    "verified_at": "2026-12-14",
    "deadline_quote": "Every landlord shall: (1) within three weeks after termination of the tenancy; ... and after receipt of the tenant's mailing address or delivery instructions, return the deposit to the tenant, with interest thereon as provided in subdivision 2, or furnish to the tenant a written statement showing the specific reason for the withholding of the deposit or any portion thereof.",
    "penalty_quote": "The bad faith retention by a landlord of a deposit, the interest thereon, or any portion thereof, in violation of this section shall subject the landlord to punitive damages not to exceed $500 for each deposit in addition to the damages provided in subdivision 4."
  },
  "MO": {
    "state": "MO",
    "status": "OK",
    "cite": "Mo. Rev. Stat. § 535.300",
    "official_url": "https://revisor.mo.gov/main/OneSection.aspx?section=535.300",
    "deadline_days": 30,
    "penalty_cite": "Mo. Rev. Stat. § 535.300",
    "penalty_url": "https://revisor.mo.gov/main/OneSection.aspx?section=535.300",
    "verified_at": "2026-12-14",
    "deadline_quote": "Within thirty days after the date of termination of the tenancy, the landlord shall: (1) Return the full amount of the security deposit; or (2) Furnish to the tenant a written itemized list of the damages for which the security deposit or any portion thereof is withheld, along with the balance of the security deposit.",
    "penalty_quote": "If the landlord wrongfully withholds all or any portion of the security deposit in violation of this section, the tenant shall recover as damages twice the amount wrongfully withheld."
  },
  "MT": {
    "state": "MT",
    "status": "OK",
    "cite": "Mont. Code Ann. § 70-25-202",
    "official_url": "https://mca.legmt.gov/bills/mca/title_0700/chapter_0250/part_0020/section_0020/0700-0250-0020-0020.html",
    "deadline_days": 30,
    "penalty_cite": "Mont. Code Ann. § 70-25-203",
    "penalty_url": "https://mca.legmt.gov/bills/mca/title_0700/chapter_0250/part_0020/section_0030/0700-0250-0020-0030.html",
    "verified_at": "2026-12-14",
    "deadline_quote": "(i) Each landlord, within 30 days subsequent to the termination of a tenancy or within 30 days subsequent to a surrender and acceptance of the leasehold premises, whichever occurs first, shall provide the departing tenant with a written list of any rent due and any damage and cleaning charges, brought after the provisions of 70-25-201 have been followed, with regard to the leasehold premises that the landlord alleges are the responsibility of the tenant.",
    "penalty_quote": "Any landlord who fails to provide the departing tenant with a written list of damage and cleaning charges as required by 70-25-202 shall forfeit all rights to withhold any portion of the security deposit for the damages or cleaning charges."
  },
  "NC": {
    "state": "NC",
    "status": "OK",
    "cite": "N.C. Gen. Stat. § 42-52",
    "official_url": "https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_42/GS_42-52.html",
    "deadline_days": null,
    "penalty_cite": null,
    "penalty_url": null,
    "verified_at": "2026-12-14",
    "deadline_quote": "In either case the landlord in writing shall itemize any damage and mail or deliver same to the tenant, together with the balance of the security deposit, no later than 30 days after termination of the tenancy and delivery of possession of the premises to the landlord.",
    "penalty_quote": null
  },
  "ND": {
    "state": "ND",
    "status": "OK",
    "cite": "N.D. Cent. Code § 47-16-07.1",
    "official_url": "https://ndlegis.gov/api/cencode/t47c16.pdf",
    "deadline_days": 30,
    "penalty_cite": "N.D. Cent. Code § 47-16-07.1",
    "penalty_url": "https://ndlegis.gov/api/cencode/t47c16.pdf",
    "verified_at": "2026-12-14",
    "deadline_quote": "Such itemization together with the amount due must be delivered or mailed to the lessee at the last address furnished lessor, along with a written notice within thirty days after termination of the lease and delivery of possession by the lessee.",
    "penalty_quote": "A lessor is liable for treble damages for any security deposit money withheld without reasonable justification."
  },
  "NE": {
    "state": "NE",
    "status": "OK",
    "cite": "Neb. Rev. Stat. § 76-1416",
    "official_url": "https://nebraskalegislature.gov/laws/statutes.php?statute=76-1416",
    "deadline_days": 14,
    "penalty_cite": "Neb. Rev. Stat. § 76-1416",
    "penalty_url": "https://nebraskalegislature.gov/laws/statutes.php?statute=76-1416",
    "verified_at": "2026-12-14",
    "deadline_quote": "The balance, if any, and a written itemization shall be delivered or mailed to the tenant within fourteen days after the date of termination of the tenancy.",
    "penalty_quote": "...the tenant may recover an amount equal to one month's periodic rent or two times the amount of the security deposit, whichever is less, as liquidated damages."
  },
  "NH": {
    "state": "NH",
    "status": "OK",
    "cite": "N.H. Rev. Stat. Ann. § 540-A:7",
    "official_url": "https://gc.nh.gov/rsa/html/LV/540-A/540-A-7.htm",
    "deadline_days": 30,
    "penalty_cite": "N.H. Rev. Stat. Ann. § 540-A:8",
    "penalty_url": "https://gc.nh.gov/rsa/html/lv/540-A/540-A-8.htm",
    "verified_at": "2026-12-14",
    "deadline_quote": "Except as provided in RSA 540-A:6, IV(c), a landlord shall return a security deposit to a tenant and pay the interest due, if any, within 30 days from the termination of the tenancy.",
    "penalty_quote": "(b) Any landlord who does not comply with RSA 540-A:6, IV or RSA 540-A:7 shall be liable to the tenant in damages in an amount equal to twice the sum of the amount of the security deposit plus any interest due under this subdivision, less any payments made and any charges owing for damages, unpaid rent, or share of real estate taxes as specified in RSA 540-A:7."
  },
  "NV": {
    "state": "NV",
    "status": "OK",
    "cite": "Nev. Rev. Stat. § 118A.242",
    "official_url": "https://www.leg.state.nv.us/nrs/nrs-118a.html",
    "deadline_days": 30,
    "penalty_cite": "Nev. Rev. Stat. § 118A.242",
    "penalty_url": "https://www.leg.state.nv.us/nrs/nrs-118a.html",
    "verified_at": "2026-12-14",
    "deadline_quote": "The landlord shall provide the tenant with an itemized, written accounting of the disposition of the security deposit or surety bond, or a combination thereof, and return any remaining portion of the security deposit to the tenant no later than 30 days after the termination of the tenancy by handing it to the tenant personally at the place where the rent is paid, or by mailing it to the tenant at the tenant's present address or, if that address is unknown, at the tenant's last known address.",
    "penalty_quote": "If the landlord fails or refuses to return the remainder of a security deposit within 30 days after the end of a tenancy, the landlord is liable to the tenant for damages: (a) In an amount equal to the entire security deposit; and (b) For a sum to be fixed by the court of not more than the amount of the entire security deposit."
  },
  "OH": {
    "state": "OH",
    "status": "OK",
    "cite": "Ohio Rev. Code § 5321.16",
    "official_url": "https://codes.ohio.gov/ohio-revised-code/section-5321.16",
    "deadline_days": 30,
    "penalty_cite": "Ohio Rev. Code § 5321.16",
    "penalty_url": "https://codes.ohio.gov/ohio-revised-code/section-5321.16",
    "verified_at": "2026-12-14",
    "deadline_quote": "Any deduction from the security deposit shall be itemized and identified by the landlord in a written notice delivered to the tenant together with the amount due, within thirty days after termination of the rental agreement and delivery of possession.",
    "penalty_quote": "...the tenant may recover the property and money due him, together with damages in an amount equal to the amount wrongfully withheld, and reasonable attorneys fees."
  },
  "OR": {
    "state": "OR",
    "status": "OK",
    "cite": "ORS 90.300(13)",
    "official_url": "https://www.oregonlegislature.gov/bills_laws/ors/ors090.html",
    "deadline_days": null,
    "deadline_quote": "The landlord shall return to the tenant the security deposit or prepaid rent or the portion of the security deposit or prepaid rent that the landlord does not claim in the manner provided by subsections (11) and (12) of this section not later than 31 days after the tenancy terminates and the tenant delivers possession to the landlord.",
    "penalty_cite": "ORS 90.300(16)",
    "penalty_url": "https://www.oregonlegislature.gov/bills_laws/ors/ors090.html",
    "penalty_quote": "If the landlord fails to comply with subsection (13) of this section or if the landlord in bad faith fails to return all or any portion of any prepaid rent or security deposit due to the tenant under this chapter or the rental agreement, the tenant may recover the money due in an amount equal to twice the amount: (a) Withheld without a written accounting under subsection (12) of this section; or (b) Withheld in bad faith.",
    "verified_at": "2026-12-14"
  },
  "PA": {
    "state": "PA",
    "status": "OK",
    "cite": "68 P.S. § 250.512(a)",
    "official_url": "https://www.legis.state.pa.us/WU01/LI/LI/US/HTM/1951/0/0020.005.000.012.000..HTM",
    "deadline_days": null,
    "deadline_quote": "Every landlord shall within thirty days of termination of a lease or upon surrender and acceptance of the leasehold premises, whichever first occurs, provide a tenant with a written list of any damages to the leasehold premises for which the landlord claims the tenant is liable.",
    "penalty_cite": "68 P.S. § 250.512(c)",
    "penalty_url": "https://www.legis.state.pa.us/WU01/LI/LI/US/HTM/1951/0/0020.005.000.012.000..HTM",
    "penalty_quote": "If the landlord fails to pay the tenant the difference between the sum deposited, including any unpaid interest thereon, and the actual damages to the leasehold premises caused by the tenant within thirty days after termination of the lease or surrender and acceptance of the leasehold premises, the landlord shall be liable in assumpsit to double the amount by which the sum deposited in escrow, including any unpaid interest thereon, exceeds the actual damages to the leasehold premises caused by the tenant as determined by any court of record or court not of record having jurisdiction in civil actions at law.",
    "verified_at": "2026-12-14"
  },
  "RI": {
    "state": "RI",
    "status": "OK",
    "cite": "R.I. Gen. Laws § 34-18-19",
    "official_url": "https://webserver.rilegislature.gov/Statutes/TITLE34/34-18/34-18-19.HTM",
    "deadline_days": 20,
    "penalty_cite": "R.I. Gen. Laws § 34-18-19",
    "penalty_url": "https://webserver.rilegislature.gov/Statutes/TITLE34/34-18/34-18-19.HTM",
    "verified_at": "2026-12-14",
    "deadline_quote": "The landlord shall deliver the notice, together with the amount of the security deposit due to the tenant, within twenty (20) days after the later of either termination of the tenancy, delivery of possession, or the tenant's providing the landlord with a forwarding address for the purpose of receiving the security deposit.",
    "penalty_quote": "(c) If the landlord fails to comply with subsection (b), the tenant may recover the amount due him or her, together with damages in an amount equal to twice the amount wrongfully withheld, and reasonable attorney fees."
  },
  "SC": {
    "state": "SC",
    "status": "OK",
    "cite": "S.C. Code Ann. § 27-40-410",
    "official_url": "https://www.scstatehouse.gov/code/t27c040.php",
    "deadline_days": 30,
    "penalty_cite": "S.C. Code Ann. § 27-40-410",
    "penalty_url": "https://www.scstatehouse.gov/code/t27c040.php",
    "verified_at": "2026-12-14",
    "deadline_quote": "Any deduction from the security/rental deposit must be itemized by the landlord in a written notice to the tenant together with the amount due, if any, within thirty days after termination of the tenancy and delivery of possession and demand by the tenant, whichever is later.",
    "penalty_quote": "(b) If the landlord fails to return to the tenant any prepaid rent or security/rental deposit with the notice required to be sent by the landlord pursuant to subsection (a), the tenant may recover the property and money in an amount equal to three times the amount wrongfully withheld and reasonable attorney's fees."
  },
  "SD": {
    "state": "SD",
    "status": "OK",
    "cite": "SDCL 43-32-24",
    "official_url": "https://sdlegislature.gov/api/Statutes/43-32-24.html",
    "deadline_days": null,
    "penalty_cite": "SDCL 43-32-24",
    "penalty_url": "https://sdlegislature.gov/api/Statutes/43-32-24.html",
    "verified_at": "2026-12-14",
    "deadline_quote": "Every lessor of residential premises shall, within twenty-one days after the termination of the tenancy and receipt of the tenant's mailing address or delivery instructions, return the security deposit described in § 43-32-6.1 to the tenant or furnish to the tenant a written statement showing the specific reason for withholding the deposit, or any portion of the deposit.",
    "penalty_quote": "The bad faith retention of a deposit, or any portion of a deposit, by a lessor of residential premises, in violation of this section, or the bad faith failure to provide the written statement or itemized accounting, as required by this section, subjects the lessor to punitive damages not to exceed two hundred dollars."
  },
  "TX": {
    "state": "TX",
    "status": "OK",
    "cite": "Tex. Prop. Code § 92.103",
    "official_url": "https://tcss.legis.texas.gov/Docs/PR/htm/PR.92.htm",
    "deadline_days": 30,
    "deadline_quote": "Except as provided by Section 92.107, the landlord shall refund a security deposit to the tenant on or before the 30th day after the date the tenant surrenders the premises.",
    "penalty_cite": "Tex. Prop. Code § 92.109",
    "penalty_url": "https://tcss.legis.texas.gov/Docs/PR/htm/PR.92.htm",
    "penalty_quote": "A landlord who in bad faith retains a security deposit in violation of this subchapter is liable for an amount equal to the sum of $100, three times the portion of the deposit wrongfully withheld, and the tenant's reasonable attorney's fees in a suit to recover the deposit.",
    "verified_at": "2026-12-14"
  },
  "VA": {
    "state": "VA",
    "status": "OK",
    "cite": "Va. Code § 55.1-1226",
    "official_url": "https://law.lis.virginia.gov/vacode/title55.1/chapter12/article2/section55.1-1226/",
    "deadline_days": null,
    "penalty_cite": "Va. Code § 55.1-1226",
    "penalty_url": "https://law.lis.virginia.gov/vacode/title55.1/chapter12/article2/section55.1-1226/",
    "verified_at": "2026-12-14",
    "deadline_quote": "The security deposit and any deductions, damages, and charges shall be itemized by the landlord in a written notice given to the tenant, together with any amount due to the tenant, within 45 days after the termination date of the tenancy or the date the tenant vacates the dwelling unit, whichever occurs last.",
    "penalty_quote": "If the landlord willfully fails to comply with this section, the court shall order the return of the security deposit to the tenant, together with actual damages and reasonable attorney fees, unless the tenant owes rent to the landlord, in which case the court shall order an amount equal to the security deposit credited against the rent due to the landlord."
  },
  "VT": {
    "state": "VT",
    "status": "OK",
    "cite": "9 V.S.A. § 4461",
    "official_url": "https://legislature.vermont.gov/statutes/section/09/137/04461",
    "deadline_days": null,
    "penalty_cite": "9 V.S.A. § 4461",
    "penalty_url": "https://legislature.vermont.gov/statutes/section/09/137/04461",
    "verified_at": "2026-12-14",
    "deadline_quote": "A landlord shall return the security deposit along with a written statement itemizing any deductions to a tenant within 14 days from the date on which the landlord discovers that the tenant vacated or abandoned the dwelling unit or the date the tenant vacated the dwelling unit, provided the landlord received notice from the tenant of that date. In the case of the seasonal occupancy and rental of a dwelling unit not intended as a primary residence, the security deposit and written statement shall be returned within 60 days.",
    "penalty_quote": "If the failure is willful, the landlord shall be liable for double the amount wrongfully withheld, plus reasonable attorney’s fees and costs."
  },
  "WA": {
    "state": "WA",
    "status": "OK",
    "cite": "RCW 59.18.280",
    "official_url": "https://app.leg.wa.gov/RCW/default.aspx?cite=59.18.280",
    "deadline_days": null,
    "penalty_cite": "RCW 59.18.280",
    "penalty_url": "https://app.leg.wa.gov/RCW/default.aspx?cite=59.18.280",
    "verified_at": "2026-12-14",
    "deadline_quote": "Within 30 days after the termination of the rental agreement and vacation of the premises or, if the tenant abandons the premises as defined in RCW 59.18.310, within 30 days after the landlord learns of the abandonment, the landlord shall give a full and specific statement of the basis for retaining any of the deposit, and any documentation required by (b) of this subsection, together with the payment of any refund due the tenant under the terms and conditions of the rental agreement.",
    "penalty_quote": "If the landlord fails to give the statement and any documentation required by subsection (1) of this section together with any refund due the tenant within the time limits specified in subsection (1) of this section he or she shall be liable to the tenant for the full amount of the deposit."
  },
  "WI": {
    "state": "WI",
    "status": "OK",
    "cite": "Wis. Stat. § 704.28",
    "official_url": "https://docs.legis.wisconsin.gov/statutes/statutes/704/28",
    "deadline_days": null,
    "penalty_cite": null,
    "penalty_url": null,
    "verified_at": "2026-12-14",
    "deadline_quote": "A landlord shall deliver or mail to a tenant the full amount of any security deposit paid by the tenant, less any amounts that may be withheld under subs. (1) and (2), within 21 days after any of the following: ... If the tenant vacates the premises on the termination date of the rental agreement, the date on which the rental agreement terminates.",
    "penalty_quote": null
  },
  "UT": {
    "state": "UT",
    "status": "OK",
    "cite": "Utah Code § 57-17-3(2)",
    "official_url": "https://le.utah.gov/xcode/Title57/Chapter17/C57-17-S3_2025050720250507.pdf",
    "deadline_days": 30,
    "deadline_quote": "No later than 30 days after the day on which a renter vacates and returns possession of a rental property to the owner or the owner's agent, the owner or the owner's agent shall mail or deliver to the renter at the renter's last known address or electronically to the renter by a means provided to the owner or owner's agent by the renter: (a) the balance of any deposit; (b) the balance of any prepaid rent; and (c) if the owner or the owner's agent made any deductions from the deposit or prepaid rent, a written notice that itemizes and explains the reason for each deduction.",
    "penalty_cite": null,
    "penalty_url": null,
    "penalty_quote": null,
    "verified_at": "2026-12-18"
  },
  "IN": {
    "state": "IN",
    "status": "OK",
    "cite": "Ind. Code § 32-31-3-12(a)",
    "official_url": "https://iga.in.gov/laws/2026/ic/titles/32#32-31-3-12",
    "deadline_days": 45,
    "deadline_quote": "Upon termination of a rental agreement, a landlord shall return to the tenant the security deposit minus any amount applied to: (1) the payment of accrued rent; (2) the amount of damages that the landlord has suffered or will reasonably suffer by reason of the tenant's noncompliance with law or the rental agreement; and (3) unpaid utility or sewer charges that the tenant is obligated to pay under the rental agreement; all as itemized by the landlord with the amount due in a written notice that is delivered to the tenant not more than forty-five (45) days after termination of the rental agreement and delivery of possession.",
    "penalty_cite": "Ind. Code § 32-31-3-12(b)",
    "penalty_url": "https://iga.in.gov/laws/2026/ic/titles/32#32-31-3-12",
    "penalty_quote": "If a landlord fails to comply with subsection (a), a tenant may recover all of the security deposit due the tenant and reasonable attorney's fees.",
    "notice_cite": "Ind. Code § 32-31-3-12(a)",
    "notice_quote": "The landlord is not liable under this chapter until the tenant supplies the landlord in writing with a mailing address to which to deliver the notice and amount prescribed by this subsection.",
    "verified_at": "2026-12-31"
  },
  "OK": {
    "state": "OK",
    "status": "OK",
    "cite": "Okla. Stat. tit. 41, § 115(B)",
    "official_url": "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os41.pdf",
    "deadline_days": 45,
    "deadline_quote": "the landlord shall return the balance of the security deposit without interest to the tenant within forty-five (45) days after the termination of tenancy, delivery of possession and written demand by the tenant",
    "penalty_cite": "Okla. Stat. tit. 41, § 115(E)",
    "penalty_url": "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os41.pdf",
    "penalty_quote": "If a landlord or manager fails to comply with this section or fails to return any prepaid rent required to be paid to a tenant under this act, the tenant may recover the damage and security deposit and prepaid rent, if any.",
    "verified_at": "2026-12-31"
  },
  "AL": {
    "state": "AL",
    "status": "OK",
    "cite": "Ala. Code § 35-9A-201(b), (c)",
    "official_url": "https://alaleg.gov/code-of-alabama?section=35-9A-201",
    "deadline_days": 60,
    "deadline_quote": "(b) Upon termination of the tenancy, money held by the landlord as security may be applied to the payment of accrued rent and the amount of damages that the landlord has suffered by reason of the tenant’s noncompliance with Section 35-9A-301 all as itemized by the landlord in a written notice delivered to the tenant together with the amount due 60 days after termination of the tenancy and delivery of possession. (c) If the landlord does not refund the entire deposit, the landlord, within the 60-day period, shall provide the tenant an itemized list of amounts withheld.",
    "penalty_cite": "Ala. Code § 35-9A-201(f)",
    "penalty_url": "https://alaleg.gov/code-of-alabama?section=35-9A-201",
    "penalty_quote": "If the landlord fails to mail a timely refund or accounting within the 60-day period, the landlord shall pay the tenant double the amount of the tenant’s original deposit.",
    "verified_at": "2026-12-31"
  },
  "NJ": {
    "state": "NJ",
    "status": "OK",
    "cite": "N.J.S.A. 46:8-21.1",
    "official_url": "https://lis.njleg.state.nj.us/nxt/gateway.dll/statutes/1/44365/44555",
    "deadline_days": 30,
    "deadline_quote": "Within 30 days after the termination of the tenant's lease or licensee's agreement, the owner or lessee shall return by personal delivery, registered or certified mail the sum so deposited",
    "penalty_cite": "N.J.S.A. 46:8-21.1",
    "penalty_url": "https://lis.njleg.state.nj.us/nxt/gateway.dll/statutes/1/44365/44555",
    "penalty_quote": "In any action by a tenant, licensee, executor, administrator or surviving spouse, or other person acting on behalf of a tenant, licensee, executor, administrator or surviving spouse, for the return of moneys due under this section, the court upon finding for the tenant, licensee, executor, administrator or surviving spouse shall award recovery of double the amount of said moneys, together with full costs of any action and, in the court's discretion, reasonable attorney's fees.",
    "verified_at": "2026-12-31"
  },
  "WV": {
    "state": "WV",
    "status": "OK",
    "cite": "W. Va. Code § 37-6A-2(a); § 37-6A-1(7)",
    "extra_urls": [{ "label": "W. Va. Code § 37-6A-1", "url": "https://code.wvlegislature.gov/37-6A-1/" }],
    "official_url": "https://code.wvlegislature.gov/37-6A-2/",
    "deadline_days": null,
    "deadline_quote": "within the applicable notice period, any security deposit held by the landlord, minus any deductions for damages or other charges, shall be delivered to the tenant ... \"Notice period\" means: (A) within 60 days of the termination of the tenancy; or (B) within 45 days of the occupation of the premise by a subsequent tenant, whichever time period is shorter.",
    "penalty_cite": "W. Va. Code § 37-6A-5(a)",
    "penalty_url": "https://code.wvlegislature.gov/37-6A-5/",
    "penalty_quote": "(a) If a landlord fails to comply with any of the provisions of this article, and such noncompliance is willful or not in good faith, the tenant is entitled to a judgment for: (1) The amount of any unreturned security deposit; and (2) Damages for annoyance or inconvenience resulting from the landlord's nonconformance equal to one and a half times the amount wrongfully withheld, unless the tenant owes rent to the landlord, in which case, the court shall order an amount equal to any amount awarded to the tenant pursuant to this subsection to be credited against any rent due to the landlord.",
    "verified_at": "2026-12-31"
  },
  "WY": {
    "state": "WY",
    "status": "OK",
    "cite": "Wyo. Stat. Ann. § 1-21-1208",
    "official_url": "https://wyoleg.gov/statutes/compress/title01.pdf",
    "deadline_days": 30,
    "penalty_cite": "Wyo. Stat. Ann. § 1-21-1208",
    "penalty_url": "https://wyoleg.gov/statutes/compress/title01.pdf",
    "verified_at": "2026-12-31",
    "deadline_quote": "The balance of any deposit and prepaid rent and a written itemization of any deductions from the deposit together with reasons therefor, shall be delivered or mailed without interest to the renter within thirty (30) days after termination of the rental agreement or within fifteen (15) days after receipt of the renter's new mailing address, whichever is later.",
    "penalty_quote": "If the owner of a residential rental unit or his agent unreasonably fails to comply with subsection (a) or (b) of this section, the renter may recover the full deposit and court costs."
  }
};
