import {
  Bank,
  BankUser,
  FraudCase,
  Rule,
  BTINEntry,
  TransactionScore,
  AuditLog,
  AccessProfile,
  AnalyticsSummary,
  MasterValue,
} from '@/types';

// Seed Banks
export const banks: Bank[] = [
  {
    id: 'bank-central',
    name: 'Central Bank',
    nameAr: 'البنك المركزي',
    code: 'CB001',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    contactEmail: 'contact@centralbank.sa',
    swiftCode: 'CBSA',
  },
  {
    id: 'bank-a',
    name: 'Al-Rajhi Bank',
    nameAr: 'مصرف الراجحي',
    code: 'RAJHI',
    status: 'ACTIVE',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
    contactEmail: 'fraud@alrajhibank.com.sa',
    swiftCode: 'RJHISARI',
  },
  {
    id: 'bank-b',
    name: 'Saudi National Bank',
    nameAr: 'البنك الأهلي السعودي',
    code: 'SNB',
    status: 'ACTIVE',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
    contactEmail: 'security@snb.com.sa',
    swiftCode: 'NCBKSAJE',
  },
];

// Seed Users (one per role)
export const users: BankUser[] = [
  {
    id: 'user-cb-supervisor',
    bankId: 'bank-central',
    email: 'supervisor@centralbank.sa',
    name: 'Ahmed Al-Mansour',
    nameAr: 'أحمد المنصور',
    role: 'CENTRALBANK_SUPERVISOR',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    mfaEnabled: true,
    lastLogin: '2024-12-01T10:00:00Z',
  },
  {
    id: 'user-cb-analyst',
    bankId: 'bank-central',
    email: 'analyst@centralbank.sa',
    name: 'Fatima Al-Zahrani',
    nameAr: 'فاطمة الزهراني',
    role: 'CENTRALBANK_DATA_ANALYST',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    mfaEnabled: true,
  },
  {
    id: 'user-consortium-admin',
    bankId: 'bank-central',
    email: 'admin@consortium.sa',
    name: 'Mohammed Al-Qahtani',
    nameAr: 'محمد القحطاني',
    role: 'CONSORTIUM_ADMIN',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    mfaEnabled: true,
  },
  {
    id: 'user-bank-admin-a',
    bankId: 'bank-a',
    email: 'admin@alrajhibank.com.sa',
    name: 'Khalid Al-Otaibi',
    nameAr: 'خالد العتيبي',
    role: 'BANK_ADMIN',
    status: 'ACTIVE',
    createdAt: '2024-01-02T00:00:00Z',
    mfaEnabled: true,
  },
  {
    id: 'user-fraud-analyst-a',
    bankId: 'bank-a',
    email: 'fraud@alrajhibank.com.sa',
    name: 'Sara Al-Dossary',
    nameAr: 'سارة الدوسري',
    role: 'BANK_FRAUD_ANALYST',
    status: 'ACTIVE',
    createdAt: '2024-01-02T00:00:00Z',
    mfaEnabled: false,
  },
  {
    id: 'user-risk-officer-a',
    bankId: 'bank-a',
    email: 'risk@alrajhibank.com.sa',
    name: 'Omar Al-Harbi',
    nameAr: 'عمر الحربي',
    role: 'BANK_RISK_OFFICER',
    status: 'ACTIVE',
    createdAt: '2024-01-02T00:00:00Z',
    mfaEnabled: true,
  },
  {
    id: 'user-auditor',
    bankId: 'bank-central',
    email: 'auditor@centralbank.sa',
    name: 'Noura Al-Shammari',
    nameAr: 'نورة الشمري',
    role: 'INTERNAL_AUDITOR',
    status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
    mfaEnabled: true,
  },
];

// Seed Cases
export const cases: FraudCase[] = [
  {
    id: 'case-001',
    bankId: 'bank-a',
    bankName: 'Al-Rajhi Bank',
    status: 'PENDING',
    fraudType: 'SIM_SWAP',
    severity: 'CRITICAL',
    amount: 125000,
    currency: 'SAR',
    occurredAt: '2024-11-28T14:30:00Z',
    detectedAt: '2024-11-28T15:45:00Z',
    narrative: 'Customer reported unauthorized transfer following SIM swap. Device hash changed, same IP location.',
    ibanMasked: 'SA**************3456',
    deviceHash: 'abc123def456',
    simHash: 'sim789xyz',
    ipAddress: '192.168.1.100',
    channel: 'MOBILE',
    evidence: [
      {
        id: 'ev-001',
        filename: 'transaction_log.pdf',
        type: 'application/pdf',
        classification: 'CONFIDENTIAL',
        url: '/uploads/ev-001.pdf',
        checksum: 'sha256:abc123',
        size: 245600,
        uploadedAt: '2024-11-29T09:00:00Z',
        uploadedBy: 'user-fraud-analyst-a',
      },
    ],
    submittedBy: 'user-fraud-analyst-a',
    submittedAt: '2024-11-29T10:00:00Z',
    createdAt: '2024-11-28T16:00:00Z',
    updatedAt: '2024-11-29T10:00:00Z',
    message: {
      FrdrRpt: {
        GrpHdr: {
          MsgId: '9b4ef6bc-2a2b-4c61-9c8c-b5ce12a4c001',
          CreDtTm: '2024-11-29T10:05:10Z',
          InstgAgt: {
            FinInstnId: {
              Othr: {
                Id: 'ALRAJHI-SAR-001',
              },
            },
          },
        },
        OrgnlGrpInf: {
          OrgnlMsgId: 'TRX-20241128-9811',
          OrgnlMsgNmId: 'pacs.008.001.10',
          OrgnlCreDtTm: '2024-11-28T14:25:11Z',
        },
        FrdrDtls: {
          FrdrTp: {
            Cd: 'SIM_SWAP',
            Desc: 'SIM swap followed by high-value transfer on mobile banking',
          },
          FrdrIdr: {
            HshdAcct: [
              'sha256:5c1bde221e46c9b99d1dc4c3b4a400d4f5aa9bdb5b6f332b4a1c09c2f32c1234',
            ],
            HshdPhneNb: [
              'sha256:ad9a1ac2c3134eabcc557890aee5c9b124654b22fd1e520f5230e5fb4fd48123',
            ],
            DevId: ['356938035643564'],
            IPAdr: ['192.168.1.100'],
          },
          OrgnCtry: 'SA',
          DstnCtry: 'AE',
          InstDomnOrgn: 'DOMESTIC',
          InstDomnDstn: 'CROSS_BORDER',
          FinImpct: {
            Amt: {
              Amt: '125000.00',
              Ccy: 'SAR',
            },
            NbOfCstmrAfd: 1,
          },
          EvdncInf: {
            EvdncTp: ['CHAT_LOG', 'SIM_CHANGE_RECORD'],
            EvdncRef: ['hash:sha256:sim-swap-001', 'case-ref:SA-RAJHI-2024-11029'],
          },
          FrdrSts: 'ACTV',
        },
        SplmtryData: [
          {
            PlcAndNm: 'frdr.001.001.01/FrdrDtls',
            Envlp: {
              FrdrXtnsn: {
                RptgInst: {
                  InstId: 'ALRAJHI-SAR-001',
                  InstTp: 'BANK',
                },
                TxInf: {
                  InstdAmt: {
                    Amt: '125000.00',
                    Ccy: 'SAR',
                  },
                  Chnl: 'MBL',
                  PmtTpInf: {
                    CtgyPurp: {
                      Cd: 'HSVS',
                    },
                  },
                  RmtInf: {
                    Ustrd: 'Emergency transfer after SIM replacement',
                  },
                },
                ISO20022MappedFlds: [
                  'GrpHdr.MsgId',
                  'OrgnlGrpInf.OrgnlMsgId',
                  'FrdrDtls.FrdrIdr.HshdAcct',
                  'FrdrDtls.FinImpct.Amt',
                  'TxInf.Chnl',
                ],
              },
            },
          },
        ],
      },
    },
  },
  {
    id: 'case-002',
    bankId: 'bank-b',
    bankName: 'Saudi National Bank',
    status: 'APPROVED',
    fraudType: 'ACCOUNT_TAKEOVER',
    severity: 'HIGH',
    amount: 85000,
    currency: 'SAR',
    occurredAt: '2024-11-25T10:00:00Z',
    detectedAt: '2024-11-25T11:30:00Z',
    narrative: 'Account credentials compromised via phishing. Multiple failed login attempts from foreign IP before success.',
    ibanMasked: 'SA**************7890',
    deviceHash: 'dev456ghi789',
    ipAddress: '45.67.89.10',
    channel: 'WEB',
    evidence: [],
    submittedBy: 'user-fraud-analyst-a',
    submittedAt: '2024-11-26T09:00:00Z',
    reviewedBy: 'user-cb-supervisor',
    reviewedAt: '2024-11-27T14:00:00Z',
    reviewNotes: 'Approved for BTIN inclusion. Classic ATO pattern.',
    createdAt: '2024-11-25T12:00:00Z',
    updatedAt: '2024-11-27T14:00:00Z',
    message: {
      FrdrRpt: {
        GrpHdr: {
          MsgId: '2c3a716d-8f11-4d5b-a1c3-21de56fb2002',
          CreDtTm: '2024-11-26T09:10:45Z',
          InstgAgt: {
            FinInstnId: {
              Othr: {
                Id: 'SNB-SAR-044',
              },
            },
          },
        },
        OrgnlGrpInf: {
          OrgnlMsgId: 'TRX-20241125-7710',
          OrgnlMsgNmId: 'pacs.008.001.10',
          OrgnlCreDtTm: '2024-11-25T09:58:00Z',
        },
        FrdrDtls: {
          FrdrTp: {
            Cd: 'ACCOUNT_TAKEOVER',
            Desc: 'Credentials compromised through phishing kit hosted offshore',
          },
          FrdrIdr: {
            HshdAcct: [
              'sha256:0b1a435a6a79af784a53dfbfed454421c0c8a2fd55f9ef540c8668253e2fe789',
            ],
            HshdCardNb: [
              'sha256:9a64bb4f4104dce33c5a2f391bd4eceb11223344556677889900aabbccddeeff',
            ],
            HshdEmail: [
              'sha256:client@example.com',
            ],
            DevId: ['A1B2-C3D4-E5F6'],
            IPAdr: ['45.67.89.10'],
            URL: ['https://secure-login-verification.net'],
          },
          OrgnCtry: 'SA',
          DstnCtry: 'TR',
          InstDomnOrgn: 'DOMESTIC',
          InstDomnDstn: 'CROSS_BORDER',
          FinImpct: {
            Amt: {
              Amt: '85000.00',
              Ccy: 'SAR',
            },
            NbOfCstmrAfd: 1,
          },
          EvdncInf: {
            EvdncTp: ['SCREENSHOT', 'FAKE_ID'],
            EvdncRef: ['hash:sha256:phishing-kit', 'case-ref:SA-SNB-2024-11025'],
          },
          FrdrSts: 'RSVD',
        },
        SplmtryData: [
          {
            PlcAndNm: 'frdr.001.001.01/FrdrDtls',
            Envlp: {
              FrdrXtnsn: {
                RptgInst: {
                  InstId: 'SNB-SAR-044',
                  InstTp: 'BANK',
                },
                TxInf: {
                  InstdAmt: {
                    Amt: '85000.00',
                    Ccy: 'SAR',
                  },
                  Chnl: 'ONLN',
                  PmtTpInf: {
                    CtgyPurp: {
                      Cd: 'SUPP',
                    },
                  },
                  RmtInf: {
                    Ustrd: 'Supplier invoice settlement - November',
                  },
                },
                ISO20022MappedFlds: [
                  'GrpHdr.MsgId',
                  'FrdrDtls.FrdrIdr.IPAdr',
                  'FrdrDtls.FrdrIdr.URL',
                  'FrdrDtls.FinImpct.Amt',
                  'TxInf.RmtInf.Ustrd',
                ],
              },
            },
          },
        ],
      },
    },
  },
  {
    id: 'case-003',
    bankId: 'bank-a',
    bankName: 'Al-Rajhi Bank',
    status: 'DRAFT',
    fraudType: 'CARD_FRAUD',
    severity: 'MEDIUM',
    amount: 12000,
    currency: 'SAR',
    occurredAt: '2024-11-30T08:00:00Z',
    detectedAt: '2024-11-30T09:00:00Z',
    narrative: 'Card-not-present transactions from overseas. Customer claims no travel.',
    ibanMasked: 'SA**************1234',
    channel: 'POS',
    evidence: [],
    submittedBy: 'user-fraud-analyst-a',
    createdAt: '2024-11-30T10:00:00Z',
    updatedAt: '2024-11-30T10:00:00Z',
    message: {
      FrdrRpt: {
        GrpHdr: {
          MsgId: 'a0fb7240-4dff-4c77-a1e3-9a1c3475d003',
          CreDtTm: '2024-12-01T06:35:18Z',
          InstgAgt: {
            FinInstnId: {
              Othr: {
                Id: 'ALRAJHI-SAR-001',
              },
            },
          },
        },
        OrgnlGrpInf: {
          OrgnlMsgId: 'TRX-20241130-2220',
          OrgnlMsgNmId: 'pacs.008.001.10',
          OrgnlCreDtTm: '2024-11-30T07:55:42Z',
        },
        FrdrDtls: {
          FrdrTp: {
            Cd: 'CARD_FRAUD',
            Desc: 'Card-not-present usage from overseas IP block',
          },
          FrdrIdr: {
            HshdCardNb: [
              'sha256:ab34cd56ef78ab90cd12ef34ab56cd78ef90ab12cd34ef56ab78cd90ef12ab34',
            ],
            HshdEmail: [
              'sha256:merchant@alerts.io',
            ],
            IPAdr: ['185.17.220.45'],
            URL: ['https://it-services-proforma.net'],
          },
          OrgnCtry: 'SA',
          DstnCtry: 'GB',
          InstDomnOrgn: 'DOMESTIC',
          InstDomnDstn: 'CROSS_BORDER',
          FinImpct: {
            Amt: {
              Amt: '12000.00',
              Ccy: 'SAR',
            },
            NbOfCstmrAfd: 1,
          },
          EvdncInf: {
            EvdncTp: ['CCTV', 'CARD_NETWORK_ALERT'],
            EvdncRef: ['hash:sha256:card-cnp-logs', 'case-ref:SA-RAJHI-2024-1130'],
          },
          FrdrSts: 'DRFT',
        },
        SplmtryData: [
          {
            PlcAndNm: 'frdr.001.001.01/FrdrDtls',
            Envlp: {
              FrdrXtnsn: {
                RptgInst: {
                  InstId: 'ALRAJHI-SAR-001',
                  InstTp: 'BANK',
                },
                TxInf: {
                  InstdAmt: {
                    Amt: '12000.00',
                    Ccy: 'SAR',
                  },
                  Chnl: 'ONLN',
                  PmtTpInf: {
                    CtgyPurp: {
                      Cd: 'SERV',
                    },
                  },
                  RmtInf: {
                    Ustrd: 'IT services retainer',
                  },
                },
                ISO20022MappedFlds: [
                  'GrpHdr.MsgId',
                  'FrdrDtls.FrdrIdr.HshdCardNb',
                  'FrdrDtls.FrdrIdr.URL',
                  'TxInf.PmtTpInf.CtgyPurp.Cd',
                ],
              },
            },
          },
        ],
      },
    },
  },
];

export const masterValues: MasterValue[] = [
  // Fraud Types
  {
    id: 'mv-fraud-sim',
    category: 'FRAUD_TYPE',
    code: 'SIM_SWAP',
    label: 'SIM Swap',
    description: 'SIM replacement used to hijack banking access',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-fraud-ato',
    category: 'FRAUD_TYPE',
    code: 'ACCOUNT_TAKEOVER',
    label: 'Account Takeover',
    description: 'Credentials compromised and hijacked',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-fraud-card',
    category: 'FRAUD_TYPE',
    code: 'CARD_FRAUD',
    label: 'Card Fraud',
    description: 'Card-not-present or cloned card activity',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-fraud-other',
    category: 'FRAUD_TYPE',
    code: 'OTHER',
    label: 'Other / Custom',
    description: 'Custom typology defined by the bank',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  // Channels
  {
    id: 'mv-channel-web',
    category: 'CHANNEL',
    code: 'WEB',
    label: 'Online Banking (WEB)',
    description: 'Browser-based channel',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-channel-mbl',
    category: 'CHANNEL',
    code: 'MOBILE',
    label: 'Mobile Banking (MBL)',
    description: 'Mobile application channel',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-channel-branch',
    category: 'CHANNEL',
    code: 'BRANCH',
    label: 'Branch',
    description: 'Branch initiated transactions',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  // Currency
  {
    id: 'mv-ccy-sar',
    category: 'CURRENCY',
    code: 'SAR',
    label: 'Saudi Riyal',
    description: 'Primary local currency',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-ccy-usd',
    category: 'CURRENCY',
    code: 'USD',
    label: 'US Dollar',
    description: 'USD settlement',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-ccy-gbp',
    category: 'CURRENCY',
    code: 'GBP',
    label: 'British Pound',
    description: 'GBP settlement',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  // Countries
  {
    id: 'mv-country-sa',
    category: 'COUNTRY',
    code: 'SA',
    label: 'Saudi Arabia',
    description: 'ISO 3166-1 alpha-2',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-country-ae',
    category: 'COUNTRY',
    code: 'AE',
    label: 'United Arab Emirates',
    description: 'ISO 3166-1 alpha-2',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-country-gb',
    category: 'COUNTRY',
    code: 'GB',
    label: 'United Kingdom',
    description: 'ISO 3166-1 alpha-2',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  // Category Purpose
  {
    id: 'mv-cat-supp',
    category: 'CATEGORY_PURPOSE',
    code: 'SUPP',
    label: 'Supplier Payment',
    description: 'Supplier settlement',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-cat-sala',
    category: 'CATEGORY_PURPOSE',
    code: 'SALA',
    label: 'Salary',
    description: 'Payroll disbursement',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mv-cat-othr',
    category: 'CATEGORY_PURPOSE',
    code: 'OTHR',
    label: 'Other',
    description: 'Other category code',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// Seed Rules
export const rules: Rule[] = [
  {
    id: 'rule-001',
    bankId: 'bank-a',
    name: 'SIM Swap + High Value Transfer',
    description: 'Detect SIM swap within 7 days followed by high-value transfers',
    status: 'ACTIVE',
    version: 2,
    conditions: [
      {
        id: 'cond-1',
        type: 'TEMPORAL',
        field: 'simHash',
        operator: 'CHANGED_WITHIN',
        value: 7,
        metadata: { unit: 'days' },
      },
      {
        id: 'cond-2',
        type: 'AMOUNT_THRESHOLD',
        field: 'amount',
        operator: '>',
        value: 50000,
      },
    ],
    actions: [
      { type: 'ESCALATE', params: { priority: 'HIGH', notifyTeam: true } },
      { type: 'SCORE_BOOST', params: { increment: 30 } },
    ],
    priority: 1,
    createdBy: 'user-risk-officer-a',
    createdAt: '2024-10-15T00:00:00Z',
    updatedAt: '2024-11-01T00:00:00Z',
    activatedAt: '2024-11-02T00:00:00Z',
    reviewedBy: 'user-cb-supervisor',
  },
  {
    id: 'rule-002',
    bankId: 'bank-a',
    name: 'Device Mismatch + BTIN Hit',
    description: 'New device with BTIN match on device hash',
    status: 'PEER_REVIEW',
    version: 1,
    conditions: [
      {
        id: 'cond-3',
        type: 'ENTITY_MATCH',
        field: 'deviceHash',
        operator: 'NOT_IN_HISTORY',
        value: true,
      },
      {
        id: 'cond-4',
        type: 'BTIN_MATCH',
        field: 'deviceHash',
        operator: 'EXISTS',
        value: true,
      },
    ],
    actions: [{ type: 'BLOCK', params: { reason: 'Fraudulent device detected' } }],
    priority: 2,
    createdBy: 'user-risk-officer-a',
    createdAt: '2024-11-20T00:00:00Z',
    updatedAt: '2024-11-20T00:00:00Z',
  },
];

// Seed BTIN Entries
export const btinEntries: BTINEntry[] = [
  {
    id: 'btin-001',
    entityType: 'DEVICE_HASH',
    valueHash: 'abc123def456',
    sources: [
      { caseId: 'case-001', bankId: 'bank-a', reportedAt: '2024-11-29T10:00:00Z' },
    ],
    confidence: 0.95,
    reportCount: 1,
    lastUpdate: '2024-11-29T10:00:00Z',
    ttl: '2025-11-29T10:00:00Z',
    tags: ['sim-swap', 'high-severity'],
  },
  {
    id: 'btin-002',
    entityType: 'IP_ADDRESS',
    valueHash: '45.67.89.10',
    sources: [
      { caseId: 'case-002', bankId: 'bank-b', reportedAt: '2024-11-26T09:00:00Z' },
    ],
    confidence: 0.88,
    reportCount: 1,
    lastUpdate: '2024-11-26T09:00:00Z',
    ttl: '2025-11-26T09:00:00Z',
    tags: ['foreign-ip', 'ato'],
  },
];

// Seed Transaction Scores
export const transactionScores: TransactionScore[] = [
  {
    transactionId: 'txn-12345',
    score: 87,
    confidence: 0.92,
    triggers: [
      { ruleId: 'rule-001', ruleName: 'SIM Swap + High Value Transfer', weight: 30 },
    ],
    matchedBtinEntries: [
      { entryId: 'btin-001', entityType: 'DEVICE_HASH', confidence: 0.95 },
    ],
    insights: {
      velocityAnomaly: true,
      geoAnomaly: false,
      deviceRisk: 85,
      behavioralDeviation: 70,
    },
    reasonTree: [
      {
        level: 1,
        reason: 'SIM swap detected within 7 days',
        weight: 30,
        children: [
          { level: 2, reason: 'Previous SIM hash: sim_old_xyz', weight: 15 },
          { level: 2, reason: 'Current SIM hash: sim789xyz', weight: 15 },
        ],
      },
      {
        level: 1,
        reason: 'Device hash matched in BTIN',
        weight: 40,
      },
      {
        level: 1,
        reason: 'High transfer amount: 125,000 SAR',
        weight: 17,
      },
    ],
    timestamp: '2024-11-28T15:45:00Z',
  },
];

// Seed Audit Logs
export const auditLogs: AuditLog[] = [
  {
    id: 'audit-001',
    userId: 'user-fraud-analyst-a',
    userName: 'Sara Al-Dossary',
    action: 'CREATE_CASE',
    entityType: 'FraudCase',
    entityId: 'case-001',
    details: { fraudType: 'SIM_SWAP', severity: 'CRITICAL' },
    ipAddress: '10.0.1.50',
    timestamp: '2024-11-28T16:00:00Z',
  },
  {
    id: 'audit-002',
    userId: 'user-cb-supervisor',
    userName: 'Ahmed Al-Mansour',
    action: 'APPROVE_CASE',
    entityType: 'FraudCase',
    entityId: 'case-002',
    details: { notes: 'Approved for BTIN inclusion. Classic ATO pattern.' },
    ipAddress: '10.0.2.20',
    timestamp: '2024-11-27T14:00:00Z',
  },
  {
    id: 'audit-003',
    userId: 'user-risk-officer-a',
    userName: 'Omar Al-Harbi',
    action: 'ACTIVATE_RULE',
    entityType: 'Rule',
    entityId: 'rule-001',
    details: { version: 2 },
    ipAddress: '10.0.1.51',
    timestamp: '2024-11-02T00:00:00Z',
  },
];

// Seed Access Profiles
export const accessProfiles: AccessProfile[] = [
  {
    id: 'ap-001',
    name: 'Central Bank Supervisor',
    role: 'CENTRALBANK_SUPERVISOR',
    permissions: [
      'manage_banks',
      'manage_users',
      'review_cases',
      'approve_cases',
      'approve_rules',
      'view_scoring',
      'access_btin',
      'view_audit',
      'view_analytics',
    ],
    scopes: ['*'],
    mfaRequired: true,
    description: 'Full access to all consortium functions',
  },
  {
    id: 'ap-002',
    name: 'Bank Fraud Analyst',
    role: 'BANK_FRAUD_ANALYST',
    permissions: ['submit_cases', 'view_scoring', 'access_btin'],
    scopes: ['own_bank'],
    mfaRequired: false,
    description: 'Submit and track fraud cases, query BTIN',
  },
];

// Seed Analytics Summary
export const analyticsSummary: AnalyticsSummary = {
  scope: 'CENTRALBANK',
  period: { from: '2024-11-01T00:00:00Z', to: '2024-12-01T00:00:00Z' },
  caseVolumes: {
    total: 127,
    byType: {
      ACCOUNT_TAKEOVER: 45,
      CARD_FRAUD: 32,
      IDENTITY_THEFT: 18,
      PHISHING: 12,
      MONEY_LAUNDERING: 8,
      SIM_SWAP: 7,
      UNAUTHORIZED_TRANSFER: 3,
      OTHER: 2,
    },
    byBank: {
      'bank-a': 67,
      'bank-b': 60,
    },
    byStatus: {
      DRAFT: 12,
      PENDING: 38,
      APPROVED: 65,
      REJECTED: 8,
      INFO_REQUESTED: 4,
    },
  },
  approvalRate: 89.2,
  avgReviewTime: 18.5,
  recurringEntities: {
    deviceHashes: 24,
    simHashes: 12,
    ipAddresses: 18,
  },
  maturityScore: 7.8,
  detectionRate: 94.3,
};
