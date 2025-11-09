// Domain Models for Central Bank Fraud Detection Consortium

export type Role =
  | 'CENTRALBANK_SUPERVISOR'
  | 'CENTRALBANK_DATA_ANALYST'
  | 'CONSORTIUM_ADMIN'
  | 'BANK_ADMIN'
  | 'BANK_FRAUD_ANALYST'
  | 'BANK_RISK_OFFICER'
  | 'INTERNAL_AUDITOR';

export type Permission =
  | 'manage_banks'
  | 'manage_users'
  | 'manage_access_profiles'
  | 'submit_cases'
  | 'review_cases'
  | 'approve_cases'
  | 'manage_rules'
  | 'approve_rules'
  | 'view_scoring'
  | 'access_btin'
  | 'view_audit'
  | 'view_analytics';

export interface Bank {
  id: string;
  name: string;
  nameAr: string;
  code: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
  contactEmail: string;
  swiftCode?: string;
}

export interface BankUser {
  id: string;
  bankId: string;
  email: string;
  name: string;
  nameAr: string;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE' | 'LOCKED';
  lastLogin?: string;
  createdAt: string;
  mfaEnabled: boolean;
}

export interface AccessProfile {
  id: string;
  name: string;
  role: Role;
  permissions: Permission[];
  scopes: string[];
  mfaRequired: boolean;
  description: string;
}

export type CaseStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'INFO_REQUESTED';

export type FraudType =
  | 'ACCOUNT_TAKEOVER'
  | 'CARD_FRAUD'
  | 'IDENTITY_THEFT'
  | 'PHISHING'
  | 'MONEY_LAUNDERING'
  | 'SIM_SWAP'
  | 'UNAUTHORIZED_TRANSFER'
  | 'OTHER';

export interface Evidence {
  id: string;
  filename: string;
  type: string;
  classification: 'CONFIDENTIAL' | 'RESTRICTED' | 'PUBLIC';
  url: string;
  checksum: string;
  size: number;
  uploadedAt: string;
  uploadedBy: string;
}

export interface FraudReportMessage {
  FrdrRpt: {
    GrpHdr: {
      MsgId: string;
      CreDtTm: string;
      InstgAgt: {
        FinInstnId: {
          Othr: {
            Id: string;
          };
        };
      };
    };
    OrgnlGrpInf: {
      OrgnlMsgId: string;
      OrgnlMsgNmId: string;
      OrgnlCreDtTm: string;
    };
    FrdrDtls: {
      FrdrTp: {
        Cd: string;
        Desc?: string;
      };
      FrdrIdr: {
        HshdAcct?: string[];
        HshdCardNb?: string[];
        HshdPhneNb?: string[];
        HshdEmail?: string[];
        DevId?: string[];
        IPAdr?: string[];
        URL?: string[];
      };
      OrgnCtry?: string;
      DstnCtry?: string;
      InstDomnOrgn?: 'DOMESTIC' | 'CROSS_BORDER';
      InstDomnDstn?: 'DOMESTIC' | 'CROSS_BORDER';
      FinImpct?: {
        Amt: {
          Amt: string;
          Ccy: string;
        };
        NbOfCstmrAfd?: number;
      };
      EvdncInf?: {
        EvdncTp?: string[];
        EvdncRef?: string[];
      };
      FrdrSts?: string;
    };
    SplmtryData?: Array<{
      PlcAndNm?: string;
      Envlp?: {
        FrdrXtnsn?: {
          RptgInst?: {
            InstId?: string;
            InstTp?: string;
          };
          TxInf?: {
            InstdAmt?: {
              Amt?: string;
              Ccy?: string;
            };
            Chnl?: string;
            PmtTpInf?: {
              CtgyPurp?: {
                Cd?: string;
              };
            };
            RmtInf?: {
              Ustrd?: string;
            };
          };
          ISO20022MappedFlds?: string[];
        };
      };
    }>;
  };
}

export interface FraudCase {
  id: string;
  bankId: string;
  bankName: string;
  status: CaseStatus;
  fraudType: FraudType;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  amount?: number;
  currency?: string;
  occurredAt: string;
  detectedAt: string;
  narrative: string;
  ibanMasked?: string;
  deviceHash?: string;
  simHash?: string;
  ipAddress?: string;
  channel: 'MOBILE' | 'WEB' | 'BRANCH' | 'ATM' | 'POS' | 'OTHER';
  evidence: Evidence[];
  submittedBy: string;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  createdAt: string;
  updatedAt: string;
  message?: FraudReportMessage;
}

export type MasterCategory =
  | 'FRAUD_TYPE'
  | 'CHANNEL'
  | 'CURRENCY'
  | 'COUNTRY'
  | 'CATEGORY_PURPOSE';

export interface MasterValue {
  id: string;
  category: MasterCategory;
  code: string;
  label: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type RuleStatus = 'DRAFT' | 'PEER_REVIEW' | 'ACTIVE' | 'INACTIVE';

export interface RuleCondition {
  id: string;
  type:
    | 'ENTITY_MATCH'
    | 'TEMPORAL'
    | 'SEVERITY'
    | 'AMOUNT_THRESHOLD'
    | 'CROSS_ENTITY'
    | 'BTIN_MATCH';
  field: string;
  operator: string;
  value: string | number | boolean;
  metadata?: Record<string, any>;
}

export interface RuleAction {
  type: 'NOTIFY' | 'BLOCK' | 'ESCALATE' | 'SCORE_BOOST';
  params: Record<string, any>;
}

export interface Rule {
  id: string;
  bankId: string;
  name: string;
  description: string;
  status: RuleStatus;
  version: number;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  activatedAt?: string;
  reviewedBy?: string;
}

export interface RuleVersion {
  id: string;
  ruleId: string;
  version: number;
  conditions: RuleCondition[];
  actions: RuleAction[];
  createdBy: string;
  createdAt: string;
  notes: string;
}

export interface TransactionScore {
  transactionId: string;
  score: number;
  confidence: number;
  triggers: {
    ruleId: string;
    ruleName: string;
    weight: number;
  }[];
  matchedBtinEntries: {
    entryId: string;
    entityType: string;
    confidence: number;
  }[];
  insights: {
    velocityAnomaly?: boolean;
    geoAnomaly?: boolean;
    deviceRisk?: number;
    behavioralDeviation?: number;
  };
  reasonTree: {
    level: number;
    reason: string;
    weight: number;
    children?: any[];
  }[];
  timestamp: string;
}

export type BTINEntityType =
  | 'DEVICE_HASH'
  | 'IP_ADDRESS'
  | 'SIM_HASH'
  | 'IBAN_PATTERN'
  | 'EMAIL_DOMAIN'
  | 'PHONE_PREFIX';

export interface BTINEntry {
  id: string;
  entityType: BTINEntityType;
  valueHash: string;
  sources: {
    caseId: string;
    bankId: string;
    reportedAt: string;
  }[];
  confidence: number;
  reportCount: number;
  lastUpdate: string;
  ttl: string;
  tags: string[];
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, any>;
  ipAddress: string;
  timestamp: string;
}

export interface AuthState {
  user: BankUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

export interface AnalyticsSummary {
  scope: 'CENTRALBANK' | 'BANK';
  bankId?: string;
  period: {
    from: string;
    to: string;
  };
  caseVolumes: {
    total: number;
    byType: Record<FraudType, number>;
    byBank?: Record<string, number>;
    byStatus: Record<CaseStatus, number>;
  };
  approvalRate: number;
  avgReviewTime: number;
  recurringEntities: {
    deviceHashes: number;
    simHashes: number;
    ipAddresses: number;
  };
  maturityScore?: number;
  detectionRate?: number;
}
