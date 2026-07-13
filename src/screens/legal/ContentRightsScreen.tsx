import React from "react";
import { LegalDocumentLayout } from "./LegalDocumentLayout";

export function ContentRightsScreen() {
  return (
    <LegalDocumentLayout
      title="Content Rights"
      updatedAt="July 10, 2026"
      intro="This page describes ownership and permitted use of Pulseboard content, branding, and user-generated account content on the web experience."
      sections={[
        {
          heading: "Our content",
          body: "The Pulseboard name, Healthy branding, logos, UI design, copy, and software are owned by Pulseboard or its licensors. You may not copy, modify, redistribute, or create derivative works from our product materials without prior written permission, except as allowed by law."
        },
        {
          heading: "Your content",
          body: "You retain rights to the personal information and health summaries associated with your account. By using Pulseboard you grant us a limited license to host, process, and display that content solely to operate the service for you."
        },
        {
          heading: "Third-party data",
          body: "Health metrics originating from Apple Health, Health Connect, or other providers remain subject to those platforms' terms. Pulseboard does not claim ownership of those underlying platform records."
        },
        {
          heading: "Feedback",
          body: "If you send feedback or suggestions, we may use them to improve the product without obligation to you."
        },
        {
          heading: "DMCA / rights requests",
          body: "If you believe content on Pulseboard infringes your rights, contact support@pulseboard.app with enough detail for us to identify the material and respond."
        }
      ]}
    />
  );
}
