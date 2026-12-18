import React from 'react';
import { Link } from 'react-router-dom';
import {
  LegalCallout,
  LegalDocumentLayout,
  LegalSection,
  type LegalTocItem,
} from '../../../components/LegalDocumentLayout';

const TOC: LegalTocItem[] = [
  { id: 'what-are-cookies', label: '1. What Are Cookies?' },
  { id: 'why-arrosa-uses', label: '2. Why ARROSA Uses Cookies' },
  { id: 'essential-cookies', label: '3. Essential Cookies' },
  { id: 'analytics-cookies', label: '4. Analytics Cookies' },
  { id: 'functional-cookies', label: '5. Functional Cookies & Browser Storage' },
  { id: 'third-party-cookies', label: '6. Third-Party Cookies & External Assets' },
  { id: 'manage-preferences', label: '7. Managing Preferences & Future Consent' },
  { id: 'browser-settings', label: '8. Disabling Cookies in Your Browser' },
  { id: 'contact', label: '9. Contact Information' },
];

export const CookiePolicyPage: React.FC = () => {
  return (
    <LegalDocumentLayout
      title="Cookie Policy"
      metaTitle="Cookie Policy — ARROSA"
      metaDescription="Transparent inventory of cookies used on ARROSA. ARROSA uses only an essential authentication cookie and does not deploy analytics or advertising cookies."
      eyebrow="Cookies & Storage"
      summary="A transparent breakdown of the cookies and browser technologies ARROSA actually uses today—covering strictly necessary authentication cookies, our current non-use of analytics/ad cookies, and browser controls."
      lastUpdated="17 December 2026"
      effectiveNote="Effective Date: [Insert Effective Date]"
      toc={TOC}
    >
      <LegalCallout variant="green" title="Summary: Strictly Necessary Authentication Cookie Only">
        <p>
          As of the Last Updated date above, ARROSA uses <strong>only one strictly necessary
          first-party session cookie</strong> (<code className="text-xs">arrosa_session</code>) to
          keep you signed in securely. We do <strong>not</strong> use analytics cookies, marketing
          pixels, or third-party advertising cookies.
        </p>
      </LegalCallout>

      <LegalSection id="what-are-cookies" number="1" title="What Are Cookies?">
        <p>
          Cookies are small text files placed on your browser or device by a website when you visit
          or sign in. They allow a web application to recognise your authenticated session across
          page loads and API requests. Similar client-side technologies include{' '}
          <code className="text-xs">localStorage</code> and <code className="text-xs">sessionStorage</code>.
        </p>
      </LegalSection>

      <LegalSection id="why-arrosa-uses" number="2" title="Why ARROSA Uses Cookies">
        <p>
          ARROSA uses a single cookie strictly to authenticate logged-in users and protect your
          workspace data from unauthorised access. Without an authentication cookie, your browser
          could not securely stay signed in while navigating between your dashboard, invoices,
          customers, expenses, and reports.
        </p>
      </LegalSection>

      <LegalSection id="essential-cookies" number="3" title="Essential Cookies">
        <p>
          Essential (strictly necessary) cookies are required for core security and login
          functionality. Because the Platform cannot operate authenticated workspaces without
          authentication, this cookie is set when you register, sign in, or launch the Demo
          Workspace, and is cleared when you click Sign Out.
        </p>

        <div className="overflow-x-auto rounded-xl border border-[#E5EAF0] mt-3">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#F7F9FC] border-b border-[#E5EAF0] text-[#142B50]">
                <th className="py-3 px-4 font-semibold">Cookie Name</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Purpose</th>
                <th className="py-3 px-4 font-semibold">Attributes &amp; Expiry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              <tr>
                <td className="py-3 px-4 font-mono text-xs text-[#142B50] font-semibold">
                  arrosa_session
                </td>
                <td className="py-3 px-4">Strictly Necessary (First-Party)</td>
                <td className="py-3 px-4 text-[#758092]">
                  Stores an HMAC-SHA256 signed session token identifying your authenticated ARROSA
                  session across API requests.
                </td>
                <td className="py-3 px-4 text-[#758092]">
                  <code className="text-xs">HttpOnly</code>, <code className="text-xs">SameSite=Lax</code>,{' '}
                  <code className="text-xs">Path=/</code>, <code className="text-xs">Secure</code>{' '}
                  (in production HTTPS). Expires after 7 days or on Sign Out.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </LegalSection>

      <LegalSection id="analytics-cookies" number="4" title="Analytics Cookies">
        <p>
          <strong>Not currently implemented.</strong> ARROSA does not use Google Analytics, Mixpanel,
          PostHog, Hotjar, or any similar web analytics or behavioural tracking cookies. If we ever
          introduce analytics cookies in the future, we will update this Cookie Policy and obtain
          your prior affirmative opt-in consent before loading them.
        </p>
      </LegalSection>

      <LegalSection id="functional-cookies" number="5" title="Functional Cookies and Browser Storage">
        <p>
          <strong>No non-essential functional cookies are currently used.</strong> Your application
          preferences (such as default currency, GST slab, tax-inclusive setting, invoice prefix, and
          notification preferences) are stored securely inside your server-side account profile
          rather than in browser tracking cookies. ARROSA also does not currently store user data in{' '}
          <code className="text-xs">localStorage</code> or <code className="text-xs">sessionStorage</code>.
        </p>
      </LegalSection>

      <LegalSection id="third-party-cookies" number="6" title="Third-Party Cookies and External Requests">
        <p>
          ARROSA does <strong>not</strong> place third-party advertising, retargeting, or social-media
          tracking cookies on your device.
        </p>
        <p>
          For visual typography, our frontend loads the &ldquo;Inter&rdquo; stylesheet from Google
          Fonts (<code className="text-xs">fonts.googleapis.com</code> and{' '}
          <code className="text-xs">fonts.gstatic.com</code>). That font request transmits standard
          HTTP request headers (such as IP address and browser user-agent) to Google&apos;s font
          servers for static font delivery and is not used by ARROSA for advertising or cross-site
          user tracking.
        </p>
      </LegalSection>

      <LegalSection id="manage-preferences" number="7" title="How You Can Manage Cookie Preferences">
        <p>
          Because ARROSA uses only the strictly necessary <code className="text-xs">arrosa_session</code>{' '}
          cookie and no optional analytics or marketing cookies, no non-essential cookie banner is
          displayed. You can end your active session and clear <code className="text-xs">arrosa_session</code>{' '}
          at any time by clicking <strong>Sign Out</strong> in the application sidebar or profile menu.
        </p>
        <p>
          Should ARROSA introduce any optional analytics or functional cookies in the future, we will
          implement an explicit opt-in preference mechanism (without pre-ticked boxes) so you can
          accept, reject, or withdraw consent at any time.
        </p>
      </LegalSection>

      <LegalSection id="browser-settings" number="8" title="How to Disable Cookies Through Browser Settings">
        <p>
          Most web browsers allow you to inspect, block, or delete cookies through their privacy and
          security settings:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Google Chrome:</strong> Settings &rarr; Privacy and security &rarr; Third-party
            cookies / Site settings &rarr; Cookies and site data.
          </li>
          <li>
            <strong>Microsoft Edge:</strong> Settings &rarr; Cookies and site permissions &rarr;
            Manage and delete cookies and site data.
          </li>
          <li>
            <strong>Mozilla Firefox:</strong> Settings &rarr; Privacy &amp; Security &rarr; Cookies
            and Site Data.
          </li>
          <li>
            <strong>Apple Safari:</strong> Settings / Preferences &rarr; Privacy &rarr; Manage Website
            Data / Block all cookies.
          </li>
        </ul>
        <p className="text-[#758092]">
          <strong>Impact of disabling cookies:</strong> You can browse ARROSA&apos;s public marketing
          and legal pages with cookies disabled. However, blocking strictly necessary cookies will
          prevent you from signing in or staying authenticated inside the{' '}
          <code className="text-xs">/app/*</code> workspace.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="9" title="Contact Information">
        <p>
          If you have questions about this Cookie Policy, contact{' '}
          <a
            href="mailto:arrosa.co@gmail.com"
            className="text-[#4F9B79] font-medium hover:underline"
          >
            arrosa.co@gmail.com
          </a>{' '}
          or visit our{' '}
          <Link to="/contact" className="text-[#4F9B79] font-medium hover:underline">
            Contact Page
          </Link>
          . For broader information on how personal data is processed, see our{' '}
          <Link to="/privacy" className="text-[#4F9B79] font-medium hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
};
