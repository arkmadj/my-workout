import { useTheme } from '@/contexts/ThemeContext'
import { Text, Paper } from '@/components/ui'

const InfoCard = ({ children }) => {
  const { colorScheme } = useTheme()
  const background = colorScheme === 'dark' ? '#101113' : '#f1f3f5'

  return (
    <Paper shadow='none' p='xs' mb='xl' bg={background}>
      <Text fs='italic'>{children}</Text>
    </Paper>
  )
}

export default InfoCard
