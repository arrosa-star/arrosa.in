import React from 'react';
import { Link } from 'react-router-dom';
import {
  LegalCallout,
  LegalDocumentLayout,
  LegalSection,
  Placeholder,
  type LegalTocItem,
} from '../../../components/LegalDocumentLayout';

const TOC: LegalTocItem[] = [
  { id: 'platform-nature', label: '1. Business Management Tool Only' },
  { id: 'analytics-informational', label: '2. Informational Dashboard & Analytics' },
  { id: 'user-entered-data', label: '3. Accuracy of User-Entered Information' },
  { id: 'user-verification', label: '4. User Responsibility for Invoices & Records' },
  { id: 'regulatory-status', label: '5. Not a Bank, Financial or Tax Advisor' },
  { id: 'professional-advice', label: '6. Consult Qualified Professionals' },
  { id: 'availability', label: '7. No Guarantee of Uninterrupted Availability' },
  { id: 'third-party', label: '8. Third-Party & AI Service Limitations' },
  { id: 'contact', label: '9. Contact Information' },
];

export const DisclaimerPage: React.FC = () => {
  return (
    <LegalDocumentLayout
      title="Disclaimer"
      metaTitle="Disclaimer — ARROSA"
      metaDescription="Important disclaimers regarding ARROSA's business management tools, GST calculation assistance, dashboards, AI insights, and regulatory status in India."
      eyebrow="Platform Disclaimer"
      summary="Clarifies the scope of ARROSA as a business software tool, your responsibility to verify invoices and tax records, and the informational nature of dashboards and AI insights."
      lastUpdated="17 December 2026"
      effectiveNote="Effective Date: [Insert Effective Date]"
      toc={TOC}
    >
      <LegalCallout variant="warning" title="Please Read Carefully Before Relying on Reports or Tax Outputs">
        <p>
          ARROSA is software that organises the numbers and records you provide. It does not audit
          your books, verify GSTINs with government portals, process bank/UPI payments, or replace
          a Chartered Accountant or legal counsel.
        </p>
      </LegalCallout>

      <LegalSection id="platform-nature" number="1" title="ARROSA Is a Business Management Software Tool">
        <p>
          ARROSA, operated by <Placeholder>[Insert Legal Entity Name]</Placeholder>, is a software
          platform designed to assist Indian small businesses, shop owners, freelancers,
          wholesalers, agencies, and service providers with creating invoices, organising customer
          records, manually tracking payments, logging expenses, and viewing business reports.
        </p>
      </LegalSection>

      <LegalSection
        id="analytics-informational"
        number="2"
        title="Financial Dashboards and Analytics Are for Informational Purposes"
      >
        <p>
          All dashboard KPIs (including revenue, expenses, receivables, and net profit), charts,
          Profit &amp; Loss summaries, CSV/PDF reports, and AI Financial Assistant responses are
          provided solely for internal organisational and informational convenience. They do not
          constitute audited financial statements, statutory accounts under the Companies Act, 2013
          or Income-tax Act, 1961, or certified tax returns.
        </p>
      </LegalSection>

      <LegalSection
        id="user-entered-data"
        number="3"
        title="No Automatic Guarantee of User-Entered Information"
      >
        <p>
          ARROSA does not independently verify, audit, or guarantee the accuracy, completeness, or
          legal validity of information entered by users—including business addresses, GSTINs,
          customer particulars, item rates, HSN/SAC details, GST slab selections, place of supply,
          payment references, or uploaded expense receipts.
        </p>
      </LegalSection>

      <LegalSection
        id="user-verification"
        number="4"
        title="User Responsibility for Invoices, Records, and Calculations"
      >
        <p>
          While ARROSA applies arithmetic rules to compute subtotals, discounts, CGST, SGST, and
          IGST based on the business state, place of supply, and tax-inclusive or tax-exclusive mode
          you select, you remain solely responsible for reviewing every invoice, calculation,
          credit/settlement entry, and exported report before sharing it with customers or relying on
          it for tax filings. ARROSA does not connect to the GSTN portal, generate IRP e-Invoices/IRNs,
          or file GST or income tax returns on your behalf.
        </p>
      </LegalSection>

      <LegalSection
        id="regulatory-status"
        number="5"
        title="Not a Bank, Financial Institution, Investment Advisor, or Tax Advisor"
      >
        <p>Unless its actual legal status and licensed services formally establish otherwise in the future:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            ARROSA is <strong>not</strong> a bank, non-banking financial company (NBFC), credit
            institution, or licensed Payment Aggregator / Payment Gateway under the Reserve Bank of
            India (RBI);
          </li>
          <li>
            ARROSA does <strong>not</strong> hold, transmit, settle, or safeguard customer funds—all
            payment records on ARROSA are manual logs of external transactions;
          </li>
          <li>
            ARROSA is <strong>not</strong> a SEBI-registered investment adviser or financial planner;
            and
          </li>
          <li>
            ARROSA is <strong>not</strong> a Chartered Accountant firm, GST practitioner, or law
            firm, and does not provide tax, audit, accounting, or legal advice.
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        id="professional-advice"
        number="6"
        title="Consult Qualified Professionals"
      >
        <p>
          Indian taxation, GST compliance (including threshold limits, composition schemes, reverse
          charge, HSN reporting, and e-invoicing mandates), accounting standards, and commercial
          contracts depend on your specific business facts. Always consult a qualified Chartered
          Accountant, tax practitioner, or advocate before making tax, financial, or legal decisions.
        </p>
      </LegalSection>

      <LegalSection
        id="availability"
        number="7"
        title="No Guarantee of Uninterrupted Website Availability"
      >
        <p>
          We strive to maintain reliable access to ARROSA, but we make no warranty that the website
          or any feature will be continuously available, uninterrupted, or error-free. Scheduled
          maintenance, hosting outages, or software defects may occasionally affect access. Maintain
          regular exported backups (CSV/PDF) of your critical business records.
        </p>
        <p>
          Data shown inside the public Demo Workspace (<code className="text-xs">demo@arrosa.in</code>)
          and marketing preview graphics on the Home page is illustrative sample data only.
        </p>
      </LegalSection>

      <LegalSection id="third-party" number="8" title="Third-Party Service Limitations">
        <p>
          Where the optional AI Financial Assistant is configured by the operator using third-party
          AI providers (Google Gemini or OpenAI), generated responses are probabilistic outputs that
          may occasionally contain errors or incomplete context and must always be cross-checked
          against your underlying ARROSA reports and invoices. ARROSA is not responsible for
          outages, rate limits, or policy changes of external infrastructure, font, or AI service
          providers.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="9" title="Contact Information">
        <p>
          For clarifications regarding this Disclaimer or our{' '}
          <Link to="/terms" className="text-[#4F9B79] font-medium hover:underline">
            Terms &amp; Conditions
          </Link>
          , please contact{' '}
          <a
            href="mailto:arrosa.co@gmail.com"
            className="text-[#4F9B79] font-medium hover:underline"
          >
            arrosa.co@gmail.com
          </a>{' '}
          or
          reach us through the{' '}
          <Link to="/contact" className="text-[#4F9B79] font-medium hover:underline">
            Contact Page
          </Link>
          .
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
};
