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
  verified_at: string;
};

export const DEPOSIT_CARDS: Record<string, DepositCard> = {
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
  "FL": {
    "state": "FL",
    "status": "OK",
    "cite": "Fla. Stat. § 83.49",
    "official_url": "https://www.flsenate.gov/Laws/Statutes/2024/83.49",
    "deadline_days": 15,
    "penalty_cite": "Fla. Stat. § 83.49",
    "penalty_url": "https://www.flsenate.gov/Laws/Statutes/2024/83.49",
    "verified_at": "2026-12-14",
    "deadline_quote": "Upon the vacating of the premises for termination of the lease, if the landlord does not intend to impose a claim on the security deposit, the landlord shall have 15 days to return the security deposit together with interest if otherwise required, or the landlord shall have 30 days to give the tenant written notice by certified mail to the tenant's last known mailing address of his or her intention to impose a claim on the deposit and the reason for imposing the claim.",
    "penalty_quote": "If the landlord fails to give the required notice within the 30-day period, he or she forfeits the right to impose a claim upon the security deposit and may not seek a setoff against the deposit but may file an action for damages after return of the deposit."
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
  "WY": {
    "state": "WY",
    "status": "OK",
    "cite": "Wyo. Stat. Ann. § 1-21-1208",
    "official_url": "https://wyoleg.gov/statutes/compress/title01.pdf",
    "deadline_days": 30,
    "penalty_cite": "Wyo. Stat. Ann. § 1-21-1208",
    "penalty_url": "https://wyoleg.gov/statutes/compress/title01.pdf",
    "verified_at": "2026-12-14",
    "deadline_quote": "The balance of any deposit and prepaid rent and a written itemization of any deductions from the deposit together with reasons therefor, shall be delivered or mailed without interest to the renter within thirty (30) days after termination of the rental agreement or within fifteen (15) days after receipt of the renter's new mailing address, whichever is later.",
    "penalty_quote": "...the renter may recover the full deposit and court costs."
  }
};
