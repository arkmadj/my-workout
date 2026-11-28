import { Text } from '@/components/ui'
import Layout from '@/components/layout/Layout/Layout.tsx'
import InfoCard from '@/components/feedback/InfoCard/InfoCard'

export default function Privacy() {
  return (
    <Layout>
      <Text fw='bold'>Privacy Policy</Text>
      <InfoCard>
        TLDR: I use a self-hosted version of{' '}
        <a href='https://umami.is/'>umami</a> for anonymised usage tracking and
        nothing more. No cookies, no user data stored.
      </InfoCard>
      <Text>
        <p>Effective date: January 15, 2020</p>
        <p>Updated date: May 07 2020</p>
        <p>
          Vincent Will (&#39;us&#39;, &#39;we&#39;, or &#39;our&#39;) operates
          the https://workout.lol website (hereinafter referred to as the
          &#39;Service&#39;).
        </p>
        <p>
          This page informs you of our policies regarding the collection, use,
          and disclosure of personal data when you use our Service and the
          choices you have associated with that data. Our Privacy Policy for
          Vincent Will is created with the help of the
          <a href='https://www.privacypolicies.com/free-privacy-policy-generator/'>
            PrivacyPolicies.com Privacy Policy Generator
          </a>
          .
        </p>
        <p>
          We use your data to provide and improve the Service. By using the
          Service, you agree to the collection and use of information in
          accordance with this policy.
        </p>
        <h2>Information Collection And Use</h2>
        <p>
          We collect several different types of information for various purposes
          to provide and improve our Service to you.
        </p>
        <h3>Types of Data Collected</h3>
        <h4>Personal Data</h4>
        <p>
          While using our Service, we may ask you to provide us with certain
          personally identifiable information that can be used to contact or
          identify you (&#39;Personal Data&#39;).
        </p>
        <h2>Contact me</h2>
        <p>
          If you have any questions about this Privacy Policy, please contact
          me:
        </p>
        <ul>
          <li>By email: info@workout.lol</li>
        </ul>
      </Text>
    </Layout>
  )
}
