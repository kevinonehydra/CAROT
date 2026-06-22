/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your email to activate your {siteName} account</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={brandRow}>
          <Text style={brand}>TIVA</Text>
          <Text style={brandTag}>Data Center Audit Platform - Uptime/TIA 942 Certification Preparation</Text>
        </Section>

        <Section style={card}>
          <Heading style={h1}>Welcome aboard 👋</Heading>
          <Text style={text}>
            Thanks for creating your <strong>{siteName}</strong> account. You're one
            click away from running your first compliance audit against Uptime
            Institute and TIA-942 standards.
          </Text>
          <Text style={text}>
            Confirm the address <strong>{recipient}</strong> to get started:
          </Text>

          <Section style={{ textAlign: 'center' as const, margin: '8px 0 28px' }}>
            <Button style={button} href={confirmationUrl}>
              Confirm my email
            </Button>
          </Section>

          <Text style={smallText}>
            Or paste this link into your browser:
          </Text>
          <Link href={confirmationUrl} style={link}>
            {confirmationUrl}
          </Link>

          <Hr style={hr} />
          <Text style={footer}>
            If you didn't create a {siteName} account, you can safely ignore this
            email — no account will be activated.
          </Text>
        </Section>

        <Text style={legal}>
          <Link href={siteUrl} style={legalLink}>
            {siteName}
          </Link>{' '}
          · Comprehensive data center facility assessments
        </Text>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail

const main = {
  backgroundColor: '#ffffff',
  fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
  padding: '24px 0',
}
const container = { maxWidth: '520px', margin: '0 auto', padding: '0 16px' }

const brandRow = { textAlign: 'center' as const, marginBottom: '16px' }
const brand = {
  fontSize: '26px',
  fontWeight: 'bold' as const,
  letterSpacing: '4px',
  color: 'hsl(174, 72%, 40%)',
  margin: '0',
}
const brandTag = {
  fontSize: '11px',
  letterSpacing: '2px',
  textTransform: 'uppercase' as const,
  color: 'hsl(215, 12%, 55%)',
  margin: '4px 0 0',
}

const card = {
  border: '1px solid hsl(210, 16%, 90%)',
  borderRadius: '12px',
  padding: '32px 28px',
  backgroundColor: '#ffffff',
}

const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: 'hsl(220, 20%, 12%)',
  margin: '0 0 18px',
}
const text = {
  fontSize: '15px',
  color: 'hsl(215, 16%, 35%)',
  lineHeight: '1.6',
  margin: '0 0 16px',
}
const smallText = {
  fontSize: '12px',
  color: 'hsl(215, 12%, 55%)',
  margin: '0 0 6px',
}
const link = {
  fontSize: '12px',
  color: 'hsl(174, 72%, 40%)',
  textDecoration: 'underline',
  wordBreak: 'break-all' as const,
}
const button = {
  backgroundColor: 'hsl(174, 72%, 46%)',
  color: 'hsl(220, 20%, 7%)',
  fontSize: '15px',
  fontWeight: 'bold' as const,
  borderRadius: '8px',
  padding: '13px 28px',
  textDecoration: 'none',
  display: 'inline-block',
}
const hr = { borderColor: 'hsl(210, 16%, 92%)', margin: '24px 0' }
const footer = { fontSize: '12px', color: 'hsl(215, 12%, 55%)', margin: '0', lineHeight: '1.5' }
const legal = {
  fontSize: '11px',
  color: 'hsl(215, 12%, 60%)',
  textAlign: 'center' as const,
  margin: '20px 0 0',
}
const legalLink = { color: 'hsl(174, 72%, 40%)', textDecoration: 'none' }
