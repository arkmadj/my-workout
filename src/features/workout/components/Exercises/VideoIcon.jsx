import { useState } from 'react'
import {
  ActionIcon,
  AspectRatio,
  LoadingOverlay,
  Modal,
  Tooltip,
} from '@/components/ui'
import { IconVideo } from '@tabler/icons-react'

const VideoIcon = ({ url }) => {
  const [opened, setOpened] = useState(false)
  const [isReady, setIsReady] = useState(false)

  function handleVideoReady() {
    setIsReady(true)
  }

  return (
    <>
      <Tooltip label='Watch demo' withArrow position='top'>
        <ActionIcon
          variant='light'
          color='blue'
          size='sm'
          radius='md'
          onClick={() => setOpened(true)}
          className='transition-all duration-200 hover:shadow-sm'
        >
          <IconVideo size='0.875rem' />
        </ActionIcon>
      </Tooltip>
      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        centered
        size='lg'
        padding='none'
      >
        <LoadingOverlay visible={!isReady} />
        <AspectRatio ratio={16 / 9} className='rounded-lg overflow-hidden'>
          <video
            playsInline
            muted
            autoPlay
            loop
            src={url}
            onLoadedData={handleVideoReady}
            className='w-full h-full object-cover'
          />
        </AspectRatio>
      </Modal>
    </>
  )
}

export default VideoIcon
