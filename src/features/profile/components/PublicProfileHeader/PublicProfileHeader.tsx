import type { ReactElement } from 'react'
import { Link } from 'react-router-dom'
import { Button, Flex, Text, Group, Badge } from '@/components/ui'
import { IconShare, IconEdit, IconUser } from '@tabler/icons-react'
import toast from 'react-hot-toast'
import { copyToClipboard } from '@/utils/clipboard'
import { useSession } from '@/contexts/AuthContext'
import useAccount from '@/hooks/useAccount'
import type {
  ProfileHeaderProps,
  AccountData,
  User,
} from '@/types/profile.types'
import type { UseSessionReturn } from '@/types/auth.types'

// ============================================================================
// Component
// ============================================================================

/**
 * Header component for the public profile page.
 *
 * Displays:
 * - User's username/slug with gradient styling
 * - "Your Profile" badge if viewing own profile
 * - Navigation buttons (My Profile, Edit Profile) for own profile
 * - Share button for copying profile link
 *
 * @param props - Component props
 * @param props.slug - The profile slug being viewed
 * @returns The rendered header component
 */
const Header = ({ slug }: ProfileHeaderProps): ReactElement => {
  // Hooks
  const { data: session } = useSession() as UseSessionReturn
  const [account = {} as AccountData] = useAccount()
  const { data: user = {} as User } = account

  // Check if viewing own profile
  const userSlug: string | undefined = session?.user?.slug || user?.slug
  const isOwnProfile: boolean = Boolean(userSlug && userSlug === slug)

  /**
   * Copies the profile URL to clipboard and shows toast notification
   */
  const handleShare = (): void => {
    const value = `${window.location.origin}/u/${slug}`
    copyToClipboard(value)
    toast.success('Copied to clipboard!')
  }

  return (
    <Flex justify='between' align='center' wrap='wrap' gap={8} className='mb-3'>
      <Group spacing='sm'>
        <Text fw='bold' fz='xl'>
          About{' '}
          <Text
            span
            inherit
            variant='gradient'
            gradient={{ from: '#4c6ef5', to: '#15aabf', deg: 45 }} // Mantine indigo[6] → cyan[6]
            sx={{ fontFamily: 'Greycliff CF, sans-serif' }}
            fz='xl'
            fw={700}
          >
            {slug}
          </Text>
        </Text>
        {isOwnProfile && (
          <Badge color='blue' variant='light' size='sm'>
            Your Profile
          </Badge>
        )}
      </Group>

      <Group spacing='sm'>
        {/* Navigation links for own profile */}
        {isOwnProfile && (
          <>
            <Link to='/view-profile'>
              <Button
                variant='light'
                size='sm'
                leftSection={<IconUser size='0.8rem' />}
              >
                My Profile
              </Button>
            </Link>
            <Link to='/profile'>
              <Button
                variant='outline'
                size='sm'
                leftSection={<IconEdit size='0.8rem' />}
              >
                Edit Profile
              </Button>
            </Link>
          </>
        )}

        {/* Share button */}
        <Button
          variant={isOwnProfile ? 'subtle' : 'outline'}
          size='sm'
          onClick={handleShare}
          leftSection={<IconShare size='0.8rem' />}
        >
          Share
        </Button>
      </Group>
    </Flex>
  )
}

export default Header
