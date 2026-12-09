/**
 * Curated Sri Lankan Citizen Life-Event Journeys and Interactive Fee/Timeline
 * Estimator data grounded in official curated service tariffs.
 */

export const LIFE_JOURNEYS = [
  {
    id: "turning-18",
    badge: "Young Adult Milestone",
    accent: "from-civic-navy via-blue-900 to-teal-800",
    title: {
      en: "Turning 18 Starter Pack",
      si: "වයස 18 සම්පූර්ණ වන තරුණ පැකේජය",
      ta: "18 வயது தொடக்க வழிகாட்டி தொகுப்பு",
    },
    description: {
      en: "Everything a young Sri Lankan needs to step into adulthood: Residence verification, National Identity Card, mandatory free TIN registration, and your first Driving Licence.",
      si: "වැඩිහිටිභාවයට පිවිසෙන ශ්‍රී ලාංකික තරුණයෙකුට අත්‍යවශ්‍ය සියල්ල: ග්‍රාම නිලධාරී සහතිකය, NIC, නොමිලේ TIN අංකය සහ පළමු රියදුරු බලපත්‍රය.",
      ta: "இளம் இலங்கையருக்கு தேவையான அனைத்தும்: கிராம அலுவலர் சான்றிதழ், NIC, இலவச TIN பதிவு மற்றும் முதல் சாரதி அனுமதிப்பத்திரம்.",
    },
    estimatedTotal: "Free – LKR 4,500+",
    estimatedTime: "2 – 8 weeks (parallelizable)",
    serviceIds: [
      "grama-niladhari-certificate",
      "nic-application",
      "tin-registration",
      "driving-licence",
    ],
    proTip:
      "Start with your Grama Niladhari certificate and NIC first — your NIC number unlocks instant free online TIN registration and NTMI medical booking.",
  },
  {
    id: "going-abroad",
    badge: "Study & Foreign Employment",
    accent: "from-civic-maroon via-slate-900 to-indigo-950",
    title: {
      en: "Going Abroad for Study or Work",
      si: "අධ්‍යාපන හෝ රැකියා සඳහා විදේශගත වීම",
      ta: "கல்வி அல்லது வேலைக்காக வெளிநாடு செல்லுதல்",
    },
    description: {
      en: "Complete official documentation bundle for overseas university admissions, scholarships, or foreign work visas: Certified Birth Certificate, All-Countries Passport, O/L & A/L Verification, and Police Clearance.",
      si: "විදේශ විශ්වවිද්‍යාල හෝ රැකියා වීසා සඳහා අවශ්‍ය සම්පූර්ණ ලේඛන පෙළගැස්ම: උප්පැන්න සහතිකය, විදේශ ගමන් බලපත්‍රය, O/L-A/L සහතික සහ පොලිස් නිෂ්කාශනය.",
      ta: "வெளிநாட்டு பல்கலைக்கழகம் அல்லது வேலை விசாவிற்கான முழு ஆவணத் தொகுப்பு: பிறப்புச் சான்றிதழ், கடவுச்சீட்டு, O/L-A/L சான்றிதழ் மற்றும் காவல்துறை சான்றிதழ்.",
    },
    estimatedTotal: "LKR 13,000 – 26,000+",
    estimatedTime: "2 – 6 weeks (faster with One-Day options)",
    serviceIds: [
      "birth-certificate",
      "sri-lanka-passport",
      "exam-certificate-verification",
      "police-clearance",
    ],
    proTip:
      "Apply for your Passport early because your Police Clearance Certificate requires clear scans of your valid Passport bio-data page.",
  },
  {
    id: "start-business",
    badge: "Entrepreneurs & SMEs",
    accent: "from-slate-900 via-civic-navy to-amber-800",
    title: {
      en: "Launch a Sri Lankan Business",
      si: "ශ්‍රී ලංකාවේ නව ව්‍යාපාරයක් ආරම්භ කිරීම",
      ta: "இலங்கையில் புதிய வணிகம் தொடங்குதல்",
    },
    description: {
      en: "Go from idea to legally compliant Sri Lankan company: confirm local residence if needed, secure your IRD Taxpayer Identification Number (TIN), and incorporate online via eROC.",
      si: "ව්‍යාපාරික අදහසක් නීත්‍යානුකූල සමාගමක් දක්වා ගෙන යන්න: ග්‍රාම නිලධාරී පදිංචි සහතිකය, IRD TIN අංකය සහ eROC මාර්ගගත සමාගම් ලියාපදිංචිය.",
      ta: "உங்கள் வணிகத்தை சட்டப்பூர்வமாக பதிவு செய்யுங்கள்: வதிவிடச் சான்றிதழ், IRD TIN பதிவு மற்றும் eROC இணையவழி நிறுவனப் பதிவு.",
    },
    estimatedTotal: "LKR 24,000 – 30,000+ (incl. eROC statutory fees)",
    estimatedTime: "1 – 2 weeks online",
    serviceIds: [
      "grama-niladhari-certificate",
      "tin-registration",
      "business-registration",
    ],
    proTip:
      "Reserve your company name on eROC first and prepare director NICs + residential proofs before submitting Form 1, 18, and 19.",
  },
  {
    id: "vehicle-owner",
    badge: "Road Readiness",
    accent: "from-teal-900 via-emerald-900 to-civic-navy",
    title: {
      en: "Driver & Vehicle Owner Kit",
      si: "රියදුරු සහ වාහන හිමිකරු කට්ටලය",
      ta: "சாரதி மற்றும் வாகன உரிமையாளர் தொகுப்பு",
    },
    description: {
      en: "Stay 100% road-legal in Sri Lanka: verify your NIC, pass the NTMI medical & DMT driving exams, and renew your annual Vehicle Revenue Licence online via eRL 2.0.",
      si: "ශ්‍රී ලංකාවේ මාර්ග නීතිවලට අනුකූලව සූදානම් වන්න: NIC, NTMI වෛද්‍ය සහතිකය, DMT රියදුරු බලපත්‍රය සහ eRL 2.0 වාර්ෂික ආදායම් බලපත්‍රය.",
      ta: "இலங்கை சாலை விதிகளுக்கு ஏற்ப தயாராகுங்கள்: NIC, NTMI மருத்துவம், DMT சாரதி அனுமதிப்பத்திரம் மற்றும் eRL 2.0 வருடாந்த வருமான உரிமம்.",
    },
    estimatedTotal: "LKR 3,500 – 10,000+",
    estimatedTime: "eRL: Instant online • New Licence: ~3–6 months",
    serviceIds: [
      "nic-application",
      "driving-licence",
      "vehicle-revenue-licence",
    ],
    proTip:
      "Complete your Vehicle Emission Test (VET) at an accredited center first—results sync digitally to eRL 2.0 within minutes (EVs are exempt).",
  },
];

/**
 * Interactive Fee & Timeline Estimator models per service.
 * All figures reflect the curated official guidance in services_data.json.
 */
export const FEE_ESTIMATOR_MODELS = {
  "sri-lanka-passport": {
    options: [
      {
        key: "applicant",
        label: "Applicant Category",
        choices: [
          { value: "adult", label: "Adult (16+ years)" },
          { value: "child", label: "Child (Under 16)" },
        ],
      },
      {
        key: "speed",
        label: "Processing Speed",
        choices: [
          { value: "normal", label: "Normal Service" },
          { value: "oneday", label: "One-Day Urgent" },
        ],
      },
    ],
    defaults: { applicant: "adult", speed: "normal" },
    compute: ({ applicant, speed }) => {
      const feeTable = {
        adult: { normal: 10000, oneday: 20000 },
        child: { normal: 3000, oneday: 9000 },
      };
      const base = feeTable[applicant][speed];
      const isOneDay = speed === "oneday";
      const isChild = applicant === "child";
      return {
        totalLkr: base,
        breakdown: [
          {
            item: `${isChild ? "Child (<16)" : "Adult (16+)"} All-Countries Passport (${
              isOneDay ? "One-Day Urgent" : "Normal"
            })`,
            amount: base,
          },
        ],
        timeline: isOneDay
          ? "Same day (at Battaramulla Head Office & selected regional offices)"
          : "~30 working days (subject to appointment queue)",
        channel: "Online pre-application + In-person Biometrics Appointment",
        situationHint: isChild
          ? "Applying for a child under 16"
          : isOneDay
          ? "One-Day urgent adult passport"
          : "Adult normal passport",
        conditionalDocs: isChild
          ? [
              "Both parents' original NICs/passports + photocopies",
              "Signed Parental Consent Letter",
            ]
          : [
              "Mandatory fingerprints & digital signature at office (ages 16–60)",
              "Previous passport (if renewing)",
            ],
      };
    },
  },
  "nic-application": {
    options: [
      {
        key: "type",
        label: "Application Type",
        choices: [
          { value: "first", label: "First-Time (Age 15+)" },
          { value: "amendment", label: "Detail Amendment" },
          { value: "duplicate", label: "Lost / Damaged Duplicate" },
        ],
      },
      {
        key: "speed",
        label: "Processing Speed",
        choices: [
          { value: "normal", label: "Normal (DS / GN)" },
          { value: "oneday", label: "One-Day Service (DRP)" },
        ],
      },
    ],
    defaults: { type: "first", speed: "normal" },
    compute: ({ type, speed }) => {
      const baseMap = { first: 0, amendment: 500, duplicate: 1000 };
      const labelMap = {
        first: "First-Time NIC Registration",
        amendment: "Amended / Revised NIC",
        duplicate: "Duplicate (Lost/Damaged) NIC",
      };
      const base = baseMap[type];
      const surcharge = speed === "oneday" ? 2000 : 0;
      const breakdown = [{ item: labelMap[type], amount: base }];
      if (surcharge > 0) breakdown.push({ item: "One-Day Expedited Surcharge", amount: surcharge });
      return {
        totalLkr: base + surcharge,
        breakdown,
        timeline:
          speed === "oneday"
            ? "Same day (at DRP Suhurupaya, Battaramulla / regional One-Day centers)"
            : "~4–8 weeks via Grama Niladhari & Divisional Secretariat",
        channel:
          speed === "oneday"
            ? "GN/DS certification + DRP One-Day Counter"
            : "Grama Niladhari / School Principal → Divisional Secretariat",
        situationHint:
          type === "duplicate"
            ? "Lost NIC replacement"
            : type === "amendment"
            ? "NIC name or address amendment"
            : "First-time NIC application",
        conditionalDocs:
          type === "duplicate"
            ? ["Certified Police Complaint Report (for lost NIC)", "Grama Niladhari residential confirmation"]
            : type === "amendment"
            ? ["Supporting legal proof (Marriage Certificate / Service letter / Deed Poll)", "Existing NIC"]
            : ["School Principal certification (if student) or GN certification"],
      };
    },
  },
  "tin-registration": {
    options: [
      {
        key: "profile",
        label: "Taxpayer Profile",
        choices: [
          { value: "individual", label: "Individual Citizen (18+)" },
          { value: "soleprop", label: "Sole Proprietor / Freelancer" },
        ],
      },
    ],
    defaults: { profile: "individual" },
    compute: ({ profile }) => ({
      totalLkr: 0,
      breakdown: [{ item: "IRD Individual TIN Registration & PDF Certificate", amount: 0 }],
      timeline: "Instant reference • Official TIN PDF via email in 1–5 working days",
      channel: "100% Online via eservices.ird.gov.lk",
      situationHint: profile === "soleprop" ? "Self-employed business TIN" : "Individual 18+ TIN",
      conditionalDocs:
        profile === "soleprop"
          ? ["Business Registration Certificate (if declaring business income)", "Proof of address if different from NIC"]
          : ["Utility bill / GN certificate only if address differs from NIC"],
    }),
  },
  "vehicle-revenue-licence": {
    options: [
      {
        key: "vehicle",
        label: "Vehicle Class",
        choices: [
          { value: "motorcycle", label: "Motorcycle" },
          { value: "car", label: "Private Motor Car" },
          { value: "ev", label: "Electric Vehicle (EV)" },
        ],
      },
      {
        key: "channel",
        label: "Renewal Channel",
        choices: [
          { value: "online", label: "eRL 2.0 Online" },
          { value: "counter", label: "DS Office Counter" },
        ],
      },
    ],
    defaults: { vehicle: "car", channel: "online" },
    compute: ({ vehicle, channel }) => {
      const baseMap = { motorcycle: 750, car: 4000, ev: 3500 };
      const labelMap = {
        motorcycle: "Indicative Annual Motorcycle Tariff",
        car: "Indicative Annual Motor Car Tariff (varies by province/weight)",
        ev: "Indicative Annual Electric Vehicle Tariff",
      };
      const base = baseMap[vehicle];
      const onlineFee = channel === "online" ? 200 : 0;
      const breakdown = [{ item: labelMap[vehicle], amount: base }];
      if (onlineFee) breakdown.push({ item: "Estimated Online Convenience & Registered Post", amount: onlineFee });
      return {
        totalLkr: base + onlineFee,
        isIndicative: true,
        breakdown,
        timeline:
          channel === "online"
            ? "Instant temporary e-Licence PDF • Original mailed in 5–10 working days"
            : "Same day over the Divisional Secretariat counter",
        channel: channel === "online" ? "Provincial eRL 2.0 Online Portal" : "Divisional Secretariat Shroff Counter",
        situationHint: vehicle === "ev" ? "Electric vehicle revenue licence" : `${vehicle} revenue licence renewal`,
        conditionalDocs:
          vehicle === "ev"
            ? ["Vehicle Emission Test (VET) is EXEMPT for fully electric vehicles", "Valid Motor Insurance Certificate"]
            : ["Valid Vehicle Emission Test (VET) digitally synced to eRL 2.0", "Valid Motor Insurance Certificate"],
      };
    },
  },
  "driving-licence": {
    options: [
      {
        key: "classes",
        label: "Vehicle Category",
        choices: [
          { value: "light", label: "Light Vehicles (Car / Motorcycle)" },
          { value: "heavy", label: "Heavy Vehicle Upgrade" },
        ],
      },
    ],
    defaults: { classes: "light" },
    compute: ({ classes }) => {
      const medical = 1500;
      const dmt = classes === "heavy" ? 3000 : 2500;
      return {
        totalLkr: medical + dmt,
        isIndicative: true,
        breakdown: [
          { item: "NTMI Medical Fitness Certificate (indicative)", amount: medical },
          {
            item: `DMT Written + Practical Exam & Smart Card (${classes === "heavy" ? "Heavy" : "Light"})`,
            amount: dmt,
          },
        ],
        timeline: "Learner Permit: Same day after written test • Practical Test: After 3 months",
        channel: "NTMI Medical Booking + DMT Werahera / District Office",
        situationHint: classes === "heavy" ? "Heavy vehicle driving licence" : "New light vehicle driving licence",
        conditionalDocs:
          classes === "heavy"
            ? ["Existing Light Vehicle Driving Licence (minimum 2 years experience)", "NTMI Heavy Vehicle Medical Certificate"]
            : ["NTMI Medical Certificate (valid 6 months)", "Original NIC + Birth Certificate"],
      };
    },
  },
  "grama-niladhari-certificate": {
    options: [
      {
        key: "counterSign",
        label: "Authentication Level",
        choices: [
          { value: "gn", label: "GN Signature Only" },
          { value: "ds", label: "GN + Divisional Secretary Counter-Sign" },
        ],
      },
    ],
    defaults: { counterSign: "gn" },
    compute: ({ counterSign }) => ({
      totalLkr: 0,
      breakdown: [
        {
          item:
            counterSign === "ds"
              ? "GN Residence/Character Certificate + DS Counter-Signature"
              : "GN Residence/Character Certificate (Form DS-04)",
          amount: 0,
        },
      ],
      timeline: counterSign === "ds" ? "Same day to 1–2 working days" : "Same day during GN public office hours",
      channel: counterSign === "ds" ? "Local GN Office → Divisional Secretariat" : "Local Grama Niladhari Office",
      situationHint: counterSign === "ds" ? "Divisional Secretary certified GN certificate" : "Standard GN residence certificate",
      conditionalDocs: [
        "Lease agreement & homeowner letter (only if renting and not on Electoral Register)",
        "Requesting institution form/letter (if applicable)",
      ],
    }),
  },
  "exam-certificate-verification": {
    options: [
      {
        key: "purpose",
        label: "Certificate Type",
        choices: [
          { value: "local", label: "Local Official Copy" },
          { value: "overseas", label: "Overseas / Foreign Verification" },
        ],
      },
      {
        key: "speed",
        label: "Service Speed",
        choices: [
          { value: "normal", label: "Online / Speed Post" },
          { value: "oneday", label: "One-Day Service (Pelawatta)" },
        ],
      },
    ],
    defaults: { purpose: "local", speed: "normal" },
    compute: ({ purpose, speed }) => {
      const base = purpose === "overseas" ? 2000 : 750;
      const rush = speed === "oneday" ? 1000 : 0;
      const breakdown = [
        {
          item: purpose === "overseas" ? "Indicative Foreign Verification Copy" : "Indicative Local Official Copy",
          amount: base,
        },
      ];
      if (rush) breakdown.push({ item: "Estimated One-Day Expedited Surcharge", amount: rush });
      return {
        totalLkr: base + rush,
        isIndicative: true,
        breakdown,
        timeline: speed === "oneday" ? "Same day at Dept. of Examinations (Pelawatta)" : "~3–7 working days via Speed Post / online",
        channel: "certificate.doenets.lk (confirm exact tariff at checkout)",
        situationHint:
          purpose === "overseas"
            ? "Foreign university exam certificate verification"
            : "Local O/L or A/L certificate copy",
        conditionalDocs:
          purpose === "overseas"
            ? ["Recipient university/embassy address", "Ministry of Foreign Affairs (MFA) attestation afterwards"]
            : ["Examination Year & Index Number", "Birth Certificate copy (only if correcting name spelling)"],
      };
    },
  },
  "birth-certificate": {
    options: [
      {
        key: "copies",
        label: "Number of Certified Copies",
        choices: [
          { value: "1", label: "1 Copy" },
          { value: "2", label: "2 Copies" },
          { value: "3", label: "3 Copies" },
        ],
      },
    ],
    defaults: { copies: "1" },
    compute: ({ copies }) => {
      const count = Number(copies) || 1;
      const perCopy = 120;
      return {
        totalLkr: count * perCopy,
        isIndicative: true,
        breakdown: [{ item: `Certified Birth Certificate Extract × ${count} (indicative)`, amount: count * perCopy }],
        timeline: "e-BMD Counter: Same day • Online/Post: ~3–7 working days",
        channel: "Any Divisional Secretariat (e-BMD) or RGD Online",
        situationHint: `Requesting ${count} certified birth certificate copies`,
        conditionalDocs: ["Original Birth Certificate details (District, Division, Date of Birth, Entry No.)"],
      };
    },
  },
  "business-registration": {
    options: [
      {
        key: "entity",
        label: "Incorporation Package",
        choices: [
          { value: "pvt", label: "Private Limited (Pvt Ltd via eROC)" },
        ],
      },
    ],
    defaults: { entity: "pvt" },
    compute: () => ({
      totalLkr: 24300,
      isIndicative: true,
      breakdown: [
        { item: "Company Name Approval (eROC statutory fee + tax, indicative)", amount: 2300 },
        { item: "Incorporation Filing (Forms 1, 18, 19 — indicative)", amount: 22000 },
      ],
      timeline: "~5–10 working days online via eROC",
      channel: "100% Online via eroc.drc.gov.lk",
      situationHint: "Private Limited company incorporation via eROC",
      conditionalDocs: [
        "Director consent (Form 18) & Company Secretary consent (Form 19)",
        "Public notice in Gazette & daily newspapers within 30 working days after incorporation",
      ],
    }),
  },
  "police-clearance": {
    options: [
      {
        key: "destination",
        label: "Clearance Purpose",
        choices: [
          { value: "local", label: "Local Employment / Official" },
          { value: "overseas", label: "Overseas Visa / Migration" },
        ],
      },
    ],
    defaults: { destination: "overseas" },
    compute: ({ destination }) => {
      const fee = destination === "overseas" ? 1500 : 1000;
      return {
        totalLkr: fee,
        isIndicative: true,
        breakdown: [
          {
            item:
              destination === "overseas"
                ? "Sri Lanka Police Clearance (Overseas — indicative portal fee)"
                : "Sri Lanka Police Clearance (Local — indicative portal fee)",
            amount: fee,
          },
        ],
        timeline: "~14–21 working days (after local police station verification)",
        channel: "Online via eservices.police.lk/ClearanceCertificate",
        situationHint: destination === "overseas" ? "Overseas police clearance certificate" : "Local police clearance",
        conditionalDocs:
          destination === "overseas"
            ? ["Clear Passport bio-data & alteration page scans", "Sworn Affidavit (only if name differs between NIC and Passport)"]
            : ["Clear NIC front/back & Birth Certificate scans"],
      };
    },
  },
};
