import { Text } from '@/components/ui'
import Layout from '@/components/layout/Layout/Layout.tsx'

export default function About() {
  return (
    <Layout>
      <Text fw='bold'>About</Text>
      <Text>
        <p>Welcome to Workout.lol!</p>
        <p>
          Workout.lol is a free and open-source platform designed to help you
          achieve your fitness goals. We are building a library of exercises and
          videos and also working on suggestion, tracking feedback and feature
          requests.
        </p>
        <p>
          Workout.lol is still in beta. Your feedback is highly valued, so
          please don&apos;t hesitate to reach out to me via{' '}
          <a href='mailto:info@workout.lol'>mail</a> if you encounter any bugs
          or have specific requests.
        </p>
        <p>
          If you enjoy using Workout.lol and would like to contribute to its
          development and maintenance, you can support us by making a{' '}
          <a
            href='https://ko-fi.com/workout_lol'
            target='_blank'
            rel='noopener noreferrer'
          >
            donation
          </a>
          . Your generous contributions will help us cover server costs, improve
          the platform, and add exciting new features.
        </p>
        <p>
          Thank you for being a part of Workout.lol. Let&apos;s get fit
          together!
        </p>
      </Text>
    </Layout>
  )
}
